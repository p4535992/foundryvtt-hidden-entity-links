import { controlEditor } from "./controls-panel.js";
import { interfaceRules, interfaceView } from "./control-rules.js";
import { MODULE_ID } from "./constants.js";
import { renderGMMarker } from "./hidden-entity-links.js";
import { directories, HiddenEntityLinkPermissions as Filter } from "./hidden-entity-link-models.js";
import { presentation } from "./links.js";
import {
  localRule,
  ruleContext,
  explainVisibility,
  navigationReason,
  navigationRule,
  resolveDocument,
  setting,
} from "./visibility.js";

const prefix = MODULE_ID + ".panel.";
const t = (key) => game.i18n.localize(prefix + key);
const optionText = (key, part) => game.i18n.localize(MODULE_ID + ".setting." + key + "." + part);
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
const presets = {
  secret: { icon: "lock", list: "hide", link: "mask" },
  merchant: { icon: "link", list: "hide", link: "allow" },
  public: { icon: "eye", list: "show", link: "allow" },
};
const optionKeys = {
  world: [
    "replace-links",
    "disguise-unreachable-links",
    "level-permission-disguise-unreachable-links",
    "no-background-only-symbol",
    "add-css-unhideshow",
  ],
  Scene: ["level-permission-scenes-nav", "level-permission-scenes-nav-name"],
};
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
const filters = () =>
  ["none", "upNone", "upLimited", "upObserver", "upOwner", "onlyLimited", "onlyObserver"].map((key, i) => [i, t(key)]);

function optionToggle(key, changes) {
  return `<label class="hel-toggle" title="${escape(optionText(key, "hint"))}"><input type="checkbox" name="${key}" ${setting(key, changes) ? "checked" : ""}> ${optionText(key, "name")}</label>`;
}

function optionSelect(key, pairs, value, disabled = false) {
  return `<label class="hel-select hel-option" title="${escape(optionText(key, "hint"))}">${optionText(key, "name")}
    <select name="${key}" ${disabled ? "disabled" : ""}>${options(pairs, value)}</select></label>`;
}

function linkOptions(changes) {
  const key = "level-permission-disguise-unreachable-links";
  // Legacy values 0 and 1 already mean Limited here. Leave the stored value alone until edited.
  const minimum = Math.max(Filter.LIMITED, setting(key, changes));
  const levels = [
    [Filter.LIMITED, t("limited")],
    [Filter.OBSERVER, t("observer")],
    [Filter.OWNER, t("owner")],
  ];
  return `<section class="hel-options">
    ${optionToggle("replace-links", changes)}
    ${optionToggle("disguise-unreachable-links", changes)}
    ${optionSelect(key, levels, minimum, !setting("disguise-unreachable-links", changes))}
  </section>`;
}

function ancestors(doc) {
  const chain = [];
  for (let f = doc?.folder; f; f = f.folder) chain.unshift(f);
  return chain;
}

// Keep subfolders and their documents together, with folders first at each level.
function directoryOrder(folders, entries) {
  const children = new Map(folders.map((item) => [item, []]));
  const roots = [];
  for (const item of [...folders, ...entries]) (children.get(item.folder) ?? roots).push(item);
  const ordered = [];
  function visit(item) {
    ordered.push(item);
    children.get(item)?.forEach(visit);
  }
  roots.forEach(visit);
  return ordered;
}

function read(scope) {
  const type = category(scope);
  const rule = localRule(scope);
  const group = directories[type];
  return {
    scope,
    type,
    rule: { ...rule },
    options: {},
    ruleChanged: false,
    enabled: group && setting("hide-" + group),
    filter: group && type !== "Scene" ? setting("level-permission-" + group) : 0,
    navigation: type === "Scene" && setting("hide-scenes-nav"),
  };
}

async function save({ scope, rule, type, enabled, filter, navigation, options, ruleChanged }) {
  if (!game.user.isGM) return;
  const set = (key, value) => game.settings.set(MODULE_ID, key, value);
  if (typeof scope === "string") {
    if (ruleChanged) {
      const values = { ...setting("rules") };
      if (rule.list || rule.link) values[scope] = { list: rule.list ?? null, link: rule.link ?? null };
      else delete values[scope];
      await set("rules", values);
    }
    for (const [key, value] of Object.entries(options)) {
      if (value !== setting(key)) await set(key, value);
    }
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

function quickChoices(rule, replace) {
  return `<section class="hel-presets" role="group" aria-label="${t("presets")}">${Object.entries(presets)
    .map(([id, preset]) => {
      const active =
        rule.list === preset.list && presentation(rule.link, replace) === presentation(preset.link, replace);
      const hint = id === "secret" && !replace ? "secretBlockHint" : id + "Hint";
      return `<button type="button" data-preset="${id}" aria-pressed="${active}">
        <strong>${icon(preset.icon)}${t(id)}</strong><span>${t(hint)}</span>
      </button>`;
    })
    .join("")}</section>`;
}

function editor(draft, count) {
  const { scope, type, rule, enabled, filter, navigation } = draft;
  const world = scope === "world";
  const kind = world ? "world" : scope === type ? "type" : folder(scope) ? "folder" : "document";
  const path = world ? [] : [t("world"), ...(type === scope ? [] : [t(type)]), ...ancestors(scope).map(title)];
  const replace = setting("replace-links", draft.options);
  const mode = presentation(rule.link || (world ? "auto" : "inherit"), replace);
  const choices = world ? ["auto", "allow"] : ["inherit", "auto", "allow"];
  choices.push(...(replace ? ["text", "mask"] : ["block"]));
  return `<header>
    <div class="hel-path"><small>${t(kind)}</small>${world ? "" : `<span>${escape(path.join(" › "))}</span>`}</div>
    <h2>${escape(world ? t("defaults") : title(scope))}</h2>
    ${world ? `<p>${t("applies")}</p>` : ""}</header>
  ${world || (scope !== type && setting("hide-" + directories[type])) ? "" : toggle("enabled", "manage", enabled)}
  ${!world && scope !== type && !enabled ? `<p class="hel-warn">${t("off")}</p>` : ""}
  ${quickChoices(rule, replace)}
  <section><strong>${icon("eye")}${t("list")}</strong>
    ${choice("list", ["inherit", "hide", "show"], rule.list, world)}
    ${!world && scope === type && type !== "Scene" && !rule.list ? select("filter", "filter", filters(), filter) : ""}
  </section>
  <section><strong>${icon("link")}${t("link")}</strong>
    ${choice("link", choices, mode)}
    <p>${t(!replace && mode === "auto" ? "autoBlockHint" : mode + "Hint")}</p>
  </section>
  ${world ? linkOptions(draft.options) : ""}
  ${
    scope === "Scene"
      ? `<section class="hel-options">
    ${toggle("navigation", "navigation", navigation)}
    ${optionKeys.Scene.map((key) => optionSelect(key, filters(), setting(key, draft.options))).join("")}
  </section>`
      : ""
  }
  ${
    folder(scope)
      ? `<section class="hel-folder">
    ${toggle("deep", "deep", rule.deep !== false)}
    ${toggle("container", "container", rule.container)}
    ${rule.container ? `<p class="hel-warn">${t("containerHint")}</p>` : `<p>${count} ${t(count === 1 ? "affectedOne" : "affected")}</p>`}
  </section>`
      : ""
  }`;
}

function sources(value) {
  if (!value) return t("offShort");
  const name = value === "world" || directories[value] ? t(value) : resolveDocument(value)?.name;
  return `${t("source")} ${escape(name ?? "–")}`;
}

function playerSummary(draft, user, docs, doc, users) {
  const head = `<small>${t("summary")}</small>${select(
    "user",
    "player",
    users.map((u) => [u.id, u.name]),
    user?.id,
  )}
    ${
      docs.length > 1
        ? select(
            "sample",
            "sample",
            docs.map((d) => [d.uuid, d.name]),
            doc?.uuid,
          )
        : ""
    }`;
  const marker = doc
    ? `<div class="hel-row-preview">${icon(icons[doc.documentName])}<span class="ellipsis">${escape(doc.name)}</span></div>`
    : "";
  const markerOptions =
    draft.scope === "world"
      ? optionToggle("no-background-only-symbol", draft.options) + optionToggle("add-css-unhideshow", draft.options)
      : "";
  const gmRow =
    marker || markerOptions
      ? `<section class="hel-sample"><small>${t("gmSidebar")}</small>${marker}${markerOptions}</section>`
      : "";
  const note = `<p class="hel-info">${icon("circle-info")}${t("readOnly")}</p>`;
  if (!user || !doc) return head + `<p>${t("empty")}</p>` + gmRow + note;
  const info = explainVisibility(doc, user, ruleContext(doc.documentName, draft), draft.options);
  const levels = ["noAccess", "limited", "observer", "owner"];
  const level = levels.findLastIndex((_, i) => doc.testUserPermission(user, i));
  const hidden = info.directoryHidden || level <= 0;
  const reason = info.tabHidden
    ? t("tabHidden")
    : info.blockedBy
      ? t("blocked") + " " + escape(resolveDocument(info.blockedBy)?.name ?? "–")
      : level <= 0
        ? t("noAccess")
        : sources(info.listSource);
  const status = (symbol, label, value, muted, source) =>
    `<div class="hel-status"><span>${icon(symbol)}${t(label)}</span><b class="${muted ? "hel-warn" : "hel-ok"}">${t(value)}</b></div>${source ? `<p>${source}</p>` : ""}`;
  const link = presentation(info.link, setting("replace-links", draft.options));
  const linkSource = info.link === "text" && info.policy !== "text" ? t("belowMinimum") : sources(info.linkSource);
  let navigation = "";
  if (doc.documentName === "Scene") {
    const reason = navigationReason(doc, user, navigationRule(user, draft), interfaceView(interfaceRules(), user.id));
    navigation = status("map", "navLabel", reason ? "hidden" : "visible", !!reason, reason && t(reason));
  }
  return (
    head +
    `<section>${status("eye", "list", hidden ? "hidden" : "visible", hidden, reason)}
    ${navigation}
    ${status("link", "link", link === "allow" ? "native" : link === "block" ? "blockedLabel" : link, link !== "allow", linkSource)}
    ${status("lock", "access", levels[level] ?? "noAccess", level <= 0)}
    </section>
    ${gmRow}${note}`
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
  let bars;
  function reset() {
    dirty = false;
    if (scope === "bars") {
      bars = controlEditor(bars, (editor) => {
        if (root.isConnected && bars === editor && !root.inert) draw();
      });
      docs = [];
      return;
    }
    bars = null;
    draft = read(scope);
    const { type } = draft;
    const types = scope === "world" ? Object.keys(directories) : [type];
    const byName = (a, b) => a.name.localeCompare(b.name);
    const entries = types.flatMap((type) => game.collections.get(type)?.contents ?? []).sort(byName);
    if (scope !== "world") {
      const folders = game.folders.contents.filter((f) => !f.pack && f.type === type).sort(byName);
      targets = directoryOrder(folders, entries);
    }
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
  }
  function navButton(target) {
    const type = target.documentName ?? target;
    const rule = localRule(target);
    const marked = rule.link || rule.list || rule.container;
    const isType = typeof target === "string" && target !== "world";
    const label = isType && scope !== "world" ? t("typeDefaults") : title(target);
    const enabled = isType && scope === "world" ? setting("hide-" + directories[type]) : null;
    const parents = typeof target === "string" ? [] : ancestors(target);
    const path = parents.length ? `title="${escape([...parents.map(title), label].join(" › "))}"` : "";
    return `<button type="button" class="hel-scope" data-scope="${escape(keyOf(target))}" aria-current="${scope === target}"
      ${path} style="--hel-depth:${search ? 0 : parents.length}">
      ${icon(icons[type])}<span>${escape(label)}</span>${marked ? `<b aria-label="${t("local")}">•</b>` : ""}
      ${enabled == null ? "" : `<span class="hel-state ${enabled ? "hel-ok" : ""}">${t(enabled ? "on" : "inactive")}</span>`}</button>`;
  }
  function results() {
    const list = root.querySelector(".hel-results");
    if (!list) return;
    const query = search.toLocaleLowerCase();
    const picked = query ? targets.filter((d) => d.name.toLocaleLowerCase().includes(query)) : targets;
    const first = picked.slice(0, 40);
    const pin = !query && typeof scope !== "string" && !first.includes(scope);
    const visible = pin ? [...new Set([...ancestors(scope), scope, ...first])].slice(0, 40) : first;
    list.innerHTML =
      visible.map(navButton).join("") +
      (picked.length > 40 ? `<p>${t("refine")}</p>` : query && !picked.length ? `<p>${t("noResults")}</p>` : "");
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
    const right = root.querySelector(".hel-items")?.scrollTop ?? 0;
    const content = bars
      ? bars.render(navButton("world"))
      : `<div class="hel-grid">
      <nav><small>${t("scope")}</small>${navButton("world")}
        ${
          scope === "world"
            ? `<button type="button" class="hel-scope hel-open-bars" data-cmd="bars">${icon("table-columns")}${t("bars")}</button>` +
              Object.keys(directories).map(navButton).join("")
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
      <aside>${playerSummary(draft, user, subset, target, users)}</aside>
      </div>`;
    root.innerHTML =
      content +
      `<footer><button type="button" class="hel-clear" data-cmd="clear">${icon("rotate-left")}${t(bars ? "clearBars" : "clear")}</button>
      <span role="status">${dirty ? t("unsaved") : saved ? t("saved") : ""}</span>
      <button type="button" data-cmd="cancel" ${dirty ? "" : "disabled"}>${t("discard")}</button>
      <button type="button" data-cmd="save" ${dirty ? "" : "disabled"}>${icon("check")}${t("save")}</button></footer>`;
    if (target)
      renderGMMarker(
        root.querySelector(".hel-row-preview"),
        target,
        ruleContext(target.documentName, draft),
        setting("no-background-only-symbol", draft.options),
        setting("add-css-unhideshow", draft.options),
      );
    results();
    root.querySelector(".hel-editor").scrollTop = mid;
    const list = root.querySelector(".hel-results");
    if (list) {
      list.scrollTop = left;
      if (!focus) list.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
    }
    const items = root.querySelector(".hel-items");
    if (items) items.scrollTop = right;
    if (focus) {
      const attr = [
        "data-hel-toggle",
        "data-hel-reset",
        "data-group",
        "data-side",
        "name",
        "data-choice",
        "data-preset",
        "data-cmd",
      ].find((a) => focus.hasAttribute(a));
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
  root.addEventListener("hel-controls", () => bars?.refresh());
  root.addEventListener("input", (event) => {
    if (event.target.name === "search") {
      search = event.target.value;
      results();
    }
  });
  root.addEventListener("change", (event) => {
    const { name, value, checked } = event.target;
    if (bars && name === "profile") {
      dirty = bars.change({ profile: value });
      return draw();
    }
    if (name === "search") return;
    if (name === "type") return navigate(value);
    if (name === "user") user = users.find((u) => u.id === value);
    else if (name === "sample") sample = value;
    else {
      if (typeof scope === "string" && optionKeys[scope]?.includes(name)) {
        draft.options[name] = event.target.type === "checkbox" ? checked : Number(value);
      } else if (name === "filter") draft.filter = Number(value);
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
    if (cmd === "bars") return navigate("bars");
    if (next) return navigate(next === "world" || directories[next] ? next : resolveDocument(next));
    if (cmd === "cancel") {
      reset();
      return draw();
    }
    if (cmd === "save") {
      root.inert = true;
      try {
        if (bars) await bars.save();
        else await save(draft);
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
    if (bars) {
      dirty = bars.change(button.dataset);
      if (button.dataset.side) root.querySelector(".hel-editor").scrollTop = 0;
      if (button.dataset.group || button.dataset.side) root.querySelector(".hel-items")?.scrollTo(0, 0);
      return draw();
    }
    if (cmd === "clear") {
      draft.rule = {};
      if (scope === draft.type) draft.filter = 0;
    }
    if (preset) {
      draft.rule.list = presets[preset].list;
      draft.rule.link = presets[preset].link;
    }
    // Keep existing world and flag values compatible when switching presentation modes.
    if (field) draft.rule[field] = choice === "inherit" ? undefined : choice === "block" ? "mask" : choice;
    draft.ruleChanged = true;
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
      position: { width: 920, height: "auto" },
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
