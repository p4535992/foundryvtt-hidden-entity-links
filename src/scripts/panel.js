import { MODULE_ID } from "./constants.js";
import { renderGMMarker } from "./hidden-entity-links.js";
import { directories } from "./hidden-entity-link-models.js";
import { localRule, ruleContext, explainVisibility, resolveDocument, setting } from "./visibility.js";

const prefix = MODULE_ID + ".panel.";
const t = (key) => game.i18n.localize(prefix + key);
const escape = (value) => foundry.utils.escapeHTML(String(value));
const icons = {
  Actor: "user",
  Item: "suitcase",
  JournalEntry: "book",
  RollTable: "list",
  Cards: "clone",
  Scene: "map",
  Folder: "folder",
  world: "layer-group",
};
const icon = (name) => `<i class="fa-solid fa-${name}" aria-hidden="true"></i>`;
const folder = (scope) => scope?.documentName === "Folder";
const title = (scope) => (typeof scope === "string" ? t(scope) : scope.name);
const keyOf = (scope) => (typeof scope === "string" ? scope : scope.uuid);
const category = (scope) => (folder(scope) ? scope.type : (scope.documentName ?? scope));
const options = (pairs, value) =>
  pairs
    .map(([id, text]) => `<option value="${escape(id)}" ${id === value ? "selected" : ""}>${escape(text)}</option>`)
    .join("");
const toggle = (field, label, value) =>
  `<label class="hel-toggle"><input type="checkbox" name="${field}" ${value ? "checked" : ""}> ${t(label)}</label>`;
const select = (field, label, pairs, value) =>
  `<label class="hel-select">${t(label)}<select name="${field}">${options(pairs, value)}</select></label>`;

function ancestors(doc) {
  const chain = [];
  for (let f = doc?.folder; f; f = f.folder) chain.unshift(f);
  return chain;
}

function read(scope) {
  const type = category(scope);
  const rule = localRule(scope);
  const group = directories[type];
  return {
    scope,
    type,
    rule: { ...rule },
    enabled: group && setting("hide-" + group),
    filter: group && type !== "Scene" ? setting("level-permission-" + group) : 0,
    navigation: type === "Scene" && setting("hide-scenes-nav"),
  };
}

async function save({ scope, rule, type, enabled, filter, navigation }) {
  if (!game.user.isGM) return;
  const set = (key, value) => game.settings.set(MODULE_ID, key, value);
  if (typeof scope === "string") {
    const values = { ...setting("rules") };
    if (rule.list || rule.link) values[scope] = { list: rule.list ?? null, link: rule.link ?? null };
    else delete values[scope];
    await set("rules", values);
    if (scope === "world") return;
    if (type === "Scene") await set("hide-scenes-nav", navigation);
    else await set("level-permission-" + directories[type], filter);
  } else {
    // One scoped patch. Never copy a document, its source text or its ownership into the update.
    const delta = {};
    const field = (key, value) => {
      const old = scope.flags?.[MODULE_ID]?.[key];
      if (value === undefined && old === undefined) return;
      if (old !== value) delta["flags." + MODULE_ID + "." + key] = value ?? new foundry.data.operators.ForcedDeletion();
    };
    if (folder(scope)) {
      field("hidden", rule.container || undefined);
      field(
        "rules",
        rule.list || rule.link
          ? { list: rule.list ?? null, link: rule.link ?? null, deep: rule.deep !== false }
          : undefined,
      );
    } else {
      field("hidden", rule.list ? rule.list === "hide" : undefined);
      field("link", rule.link || undefined);
    }
    if (Object.keys(delta).length) await scope.update(delta);
  }
  if ((scope === type || enabled) && enabled !== setting("hide-" + directories[type]))
    await set("hide-" + directories[type], enabled);
}

function choice(field, labels, value, world = false) {
  return `<div class="hel-segments" role="group" aria-label="${t(field)}">${labels
    .map(
      (label) =>
        `<button type="button" data-field="${field}" data-choice="${label}" aria-pressed="${(value || "inherit") === label}">${t(world && label === "inherit" ? "default" : label)}</button>`,
    )
    .join("")}</div>`;
}

function editor(draft, count) {
  const { scope, type, rule, enabled, filter, navigation } = draft;
  const world = scope === "world";
  const kind = world ? "world" : scope === type ? "type" : folder(scope) ? "folder" : "document";
  const path = world ? [] : [t("world"), ...(type === scope ? [] : [t(type)]), ...ancestors(scope).map(title)];
  const mode = world ? "auto" : "inherit";
  return `<header><small>${t(kind)}</small><h2>${escape(world ? t("defaults") : title(scope))}</h2>
    <p>${world ? t("applies") : escape(path.join(" › "))}</p></header>
  ${world || (scope !== type && setting("hide-" + directories[type])) ? "" : toggle("enabled", "manage", enabled)}
  ${!world && !enabled ? `<p class="hel-warn">${t("off")}</p>` : ""}
  ${folder(scope) ? toggle("container", "container", rule.container) : ""}
  <section><strong>${icon("eye")}${t("list")}</strong>
    ${choice("list", ["inherit", "hide", "show"], rule.list, world)}
    ${
      !world && scope === type && type !== "Scene" && !rule.list
        ? select(
            "filter",
            "filter",
            ["none", "upNone", "upLimited", "upObserver", "upOwner", "onlyLimited", "onlyObserver"].map((x, i) => [
              i,
              t(x),
            ]),
            filter,
          )
        : ""
    }
    ${type === "Scene" && scope === type ? toggle("navigation", "navigation", navigation) : ""}
  </section>
  <section><strong>${icon("link")}${t("link")}</strong>
    ${choice("link", world ? ["auto", "allow", "text", "mask"] : ["inherit", "auto", "allow", "text", "mask"], rule.link || mode)}
    <p>${t((rule.link || mode) + "Hint")}</p>
  </section>
  ${folder(scope) ? toggle("deep", "deep", rule.deep !== false) + `<p>${count} ${t("affected")}</p>` : ""}
  <section><strong>${icon("wand-magic-sparkles")}${t("presets")}</strong>
  <div class="hel-presets">${["secret", "merchant", "public"].map((k) => `<button type="button" data-preset="${k}">${t(k)}</button>`).join("")}</div></section>
  <button type="button" class="hel-clear" data-cmd="clear">${icon("rotate-left")}${t("clear")}</button>`;
}

function sources(value) {
  if (!value) return t("offShort");
  if (value === "world" || directories[value]) return t(value);
  return escape(resolveDocument(value)?.name ?? "–");
}

function preview(draft, user, docs, doc, users) {
  const head = `<small>${t("preview")}</small>${select(
    "user",
    "player",
    users.map((u) => [u.id, u.name]),
    user?.id,
  )}
    ${select(
      "sample",
      "sample",
      docs.map((d) => [d.uuid, d.name]),
      doc?.uuid,
    )}`;
  if (!doc) return head + `<p>${t("empty")}</p>`;
  const gmRow = `<section class="hel-sample"><small>${t("gmSidebar")}</small><div class="hel-row-preview">${icon(icons[doc.documentName])}<span class="ellipsis">${escape(doc.name)}</span></div></section>`;
  if (!user) return head + gmRow + `<p>${t("empty")}</p>`;
  const info = explainVisibility(doc, user, ruleContext(doc.documentName, draft));
  const levels = ["noAccess", "limited", "observer", "owner"];
  const level = levels.findLastIndex((_, i) => doc.testUserPermission(user, i));
  const hidden = info.directoryHidden || level <= 0;
  const reason = info.tabHidden
    ? t("tabHidden")
    : info.blockedBy
      ? t("blocked") + " " + sources(info.blockedBy)
      : level <= 0
        ? t("noAccess")
        : sources(info.listSource);
  const status = (symbol, label, value, muted, source) =>
    `<div class="hel-status"><span>${icon(symbol)}${t(label)}</span><b class="${muted ? "hel-warn" : "hel-ok"}">${t(value)}</b></div>${source ? `<p>${source}</p>` : ""}`;
  const text = info.link === "mask" ? t("maskedTitle") : escape(doc.name);
  return (
    head +
    `<section>${status("eye", "list", hidden ? "hidden" : "visible", hidden, reason)}
    ${status("link", "link", info.link === "allow" ? "native" : info.link, info.link !== "allow", sources(info.linkSource))}
    ${status("lock", "access", levels[level] ?? "noAccess", level <= 0)}
    </section>
    <div class="hel-paper"><small>${t("example")}</small>${t("see")} <span class="hel-${info.link}">${text}</span></div>
    ${gmRow}
    <p class="hel-info">${icon("circle-info")}${t("readOnly")}</p>`
  );
}

function panel(scope) {
  const root = document.createElement("div");
  root.className = "hel-panel";
  const users = game.users.contents.filter((u) => !u.isGM);
  let draft = read(scope),
    user = users[0],
    sample,
    search = "",
    dirty = false;
  let targets = [],
    docs = [];
  function reset() {
    draft = read(scope);
    const { type } = draft;
    const types = scope === "world" ? Object.keys(directories) : [type];
    const byName = (a, b) => a.name.localeCompare(b.name);
    const entries = types.flatMap((type) => game.collections.get(type)?.contents ?? []).sort(byName);
    const folders = game.folders.contents.filter((f) => !f.pack && f.type === type).sort(byName);
    targets = scope === "world" ? [] : [...folders, ...entries];
    docs =
      typeof scope === "string"
        ? entries
        : folder(scope)
          ? entries.filter((d) => ancestors(d).includes(scope))
          : [scope];
    if (scope === "world") {
      const managed = new Set(types.filter((type) => setting("hide-" + directories[type])));
      docs.sort((a, b) => Number(managed.has(b.documentName)) - Number(managed.has(a.documentName)));
    }
    if (!docs.some((d) => d.uuid === sample)) sample = docs[0]?.uuid;
    dirty = false;
  }
  function navButton(target) {
    const type = target.documentName ?? target;
    const rule = localRule(target);
    const marked = rule.link || rule.list || rule.container;
    return `<button type="button" class="hel-scope" data-scope="${escape(keyOf(target))}" aria-current="${scope === target}">
      ${icon(icons[type])}<span>${escape(title(target))}</span>${marked ? `<b aria-label="${t("local")}">•</b>` : ""}</button>`;
  }
  function results() {
    const list = root.querySelector(".hel-results");
    if (!list) return;
    const query = search.toLocaleLowerCase();
    const picked = query ? targets.filter((d) => d.name.toLocaleLowerCase().includes(query)) : targets;
    const path = typeof scope === "string" ? [] : [...ancestors(scope), scope];
    const visible = query ? picked : [...new Set([...path, ...picked.slice(0, 40)])];
    list.innerHTML = visible.slice(0, 40).map(navButton).join("") + (picked.length > 40 ? `<p>${t("refine")}</p>` : "");
  }
  function draw(saved = false) {
    const { type } = draft;
    const subset =
      folder(scope) && !draft.rule.container && draft.rule.deep === false
        ? docs.filter((d) => d.folder === scope)
        : docs;
    const target = subset.find((doc) => doc.uuid === sample) ?? subset[0];
    const focus = root.contains(document.activeElement) ? document.activeElement : null;
    const mid = root.querySelector(".hel-editor")?.scrollTop ?? 0;
    const left = root.querySelector(".hel-results")?.scrollTop ?? 0;
    root.innerHTML = `<div class="hel-grid">
      <nav><small>${t("scope")}</small>${navButton("world")}
        ${
          scope === "world"
            ? Object.keys(directories).map(navButton).join("")
            : select(
                "type",
                "type",
                Object.keys(directories).map((k) => [k, t(k)]),
                type,
              ) +
              navButton(type) +
              `<input type="search" name="search" aria-label="${t("search")}" placeholder="${t("search")}" value="${escape(search)}"><div class="hel-results"></div>`
        }
        <p class="hel-legend">● &nbsp;${t("local")}</p>
      </nav>
      <main class="hel-editor">${editor(draft, subset.length)}</main>
      <aside>${preview(draft, user, subset, target, users)}</aside>
      </div>
      <footer><span role="status">${dirty ? t("unsaved") : saved ? t("saved") : ""}</span>
      <button type="button" data-cmd="cancel" ${dirty ? "" : "disabled"}>${t("discard")}</button>
      <button type="button" data-cmd="save" ${dirty ? "" : "disabled"}>${icon("check")}${t("save")}</button></footer>`;
    if (target)
      renderGMMarker(
        root.querySelector(".hel-row-preview"),
        target,
        ruleContext(target.documentName, draft),
        setting("no-background-only-symbol"),
        setting("add-css-unhideshow"),
      );
    results();
    root.querySelector(".hel-editor").scrollTop = mid;
    const list = root.querySelector(".hel-results");
    if (list) list.scrollTop = left;
    if (focus) {
      const attr = ["name", "data-choice", "data-preset", "data-cmd"].find((a) => focus.hasAttribute(a));
      const field = focus.dataset.field ? `[data-field="${focus.dataset.field}"]` : "";
      if (attr)
        root
          .querySelector(`${field}[${attr}="${CSS.escape(focus.getAttribute(attr))}"]`)
          ?.focus({ preventScroll: true });
    }
  }
  function navigate(target) {
    if (!target || target === scope) return draw();
    if (dirty && !window.confirm(t("confirm"))) return draw();
    scope = target;
    search = "";
    reset();
    root.replaceChildren();
    draw();
  }
  root.addEventListener("input", (event) => {
    if (event.target.name === "search") {
      search = event.target.value;
      results();
    }
  });
  root.addEventListener("change", (event) => {
    const { name, value, checked } = event.target;
    if (name === "search") return;
    if (name === "type") return navigate(value);
    if (name === "user") user = users.find((u) => u.id === value);
    else if (name === "sample") sample = value;
    else {
      if (name === "filter") draft.filter = Number(value);
      else if (name === "enabled" || name === "navigation") draft[name] = checked;
      else draft.rule[name] = checked;
      dirty = true;
    }
    draw();
  });
  root.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { scope: next, field, choice, preset, cmd } = button.dataset;
    if (next) return navigate(next === "world" || directories[next] ? next : resolveDocument(next));
    if (cmd === "cancel") {
      reset();
      return draw();
    }
    if (cmd === "save") {
      root.inert = true;
      try {
        await save(draft);
        reset();
        draw(true);
      } catch (error) {
        ui.notifications.error(t("error"));
        console.error(MODULE_ID, error);
      } finally {
        root.inert = false;
      }
      return;
    }
    if (cmd === "clear") {
      draft.rule = {};
      if (scope === draft.type) draft.filter = 0;
    }
    if (preset) {
      draft.rule.list = preset === "public" ? "show" : "hide";
      draft.rule.link = preset === "secret" ? "mask" : "allow";
    }
    if (field) draft.rule[field] = choice === "inherit" ? undefined : choice;
    dirty = true;
    draw();
  });
  reset();
  draw();
  return root;
}

let Panel;

/** Register the GM-only editor with Foundry's native settings menu. */
export function registerPanel() {
  Panel = class VisibilityPanel extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS = {
      id: MODULE_ID + "-visibility-{id}",
      classes: ["hel-window"],
      position: { width: 1020, height: "auto" },
      window: { title: prefix + "title", icon: "fa-solid fa-eye" },
    };
    scope = "world";
    async _renderHTML() {
      return panel(this.scope);
    }
    _replaceHTML(result, content) {
      content.replaceChildren(result);
    }
  };
  game.settings.registerMenu(MODULE_ID, "visibilityPanel", {
    name: prefix + "title",
    label: prefix + "open",
    hint: prefix + "hint",
    icon: "fa-solid fa-eye",
    restricted: true,
    type: Panel,
  });
}

/** Open the same rule editor from a world directory context menu. */
export function openPanel(scope) {
  if (!game.user.isGM) return;
  const app = new Panel();
  app.scope = scope;
  return app.render({ force: true });
}
