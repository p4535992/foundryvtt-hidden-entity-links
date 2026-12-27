import { MODULE_ID } from "./constants.js";
import { controlGroups } from "./controls.js";
import { interfaceRules, interfaceView, interfaceChanged, isGMOnly, saveInterface } from "./control-rules.js";
import { playerGroups, inspectControls } from "./control-catalog.js";

const t = (name) => game.i18n.localize(MODULE_ID + ".controls." + name);
const escape = (text) => foundry.utils.escapeHTML(String(text));
const icon = (value) => `<i class="${escape(value || "fa-solid fa-circle-dot")}" aria-hidden="true"></i>`;
const count = (n) => (n ? `<b class="hel-count">${n}</b>` : "");
const sides = { left: "align-left", right: "align-right", areas: "grip", summary: "list-check" };
const auto = "ui/hotbar/auto";
const shield = () => icon("fa-solid fa-user-shield");

/** Share a single draft across all tabs and players. Reports last only for the open editor. */
export function controlEditor(previous, redraw) {
  let local = controlGroups();
  const original = interfaceRules();
  const draft = interfaceRules();
  const players = draft.players.sort((a, b) => a.name.localeCompare(b.name));
  const reports = previous?.reports ?? new Map();
  let pending = false;
  const state = {
    side: previous?.side ?? (local.left.length ? "left" : "right"),
    group: previous?.group,
    who: previous?.who ?? "",
    reports,
    /** Store only edited choices. */
    save: () => saveInterface(original, draft),
    /** Render the current profile. */
    render,
    /** Update the draft without persisting it. */
    change,
    /** Pick up newly registered tools, keeping pending edits. */
    refresh,
  };
  if (!previous) refresh(false);
  return state;

  async function refresh(reload = true) {
    if (reload) local = controlGroups();
    if (pending) return;
    pending = true;
    const entries = await Promise.all(
      players.filter((u) => u.active).map(async (u) => [u.id, await inspectControls(u)]),
    );
    reports.clear();
    for (const [id, groups] of entries) if (groups) reports.set(id, groups);
    pending = false;
    redraw?.(state);
  }

  function change({ side, group, helToggle, helReset, cmd, profile }) {
    if (profile !== undefined) {
      state.who = profile;
      if (profile && profile !== "personal" && !reports.has(profile)) refresh();
    }
    if (side) {
      state.side = side;
      state.group = undefined;
    }
    if (group) state.group = group;
    if (cmd === "refresh") refresh();
    const view = interfaceView(draft, state.who);
    const p = view.profile;
    const personal = state.who === "personal";
    const hide = p?.hide ?? draft.defaults;
    if (cmd === "clear") {
      hide.clear();
      if (p) {
        p.show.clear();
        p.exempt = false;
      }
    }
    if (cmd === "exempt" && p && !personal) p.exempt = !p.exempt;
    if (helReset && !isGMOnly(helReset)) {
      hide.delete(helReset);
      p?.show.delete(helReset);
    }
    if (helToggle && !isGMOnly(helToggle) && !p?.exempt && !view.parent(helToggle)) {
      if (view.hidden.has(helToggle)) {
        hide.delete(helToggle);
        if (p && !personal) p.show.add(helToggle);
      } else {
        p?.show.delete(helToggle);
        hide.add(helToggle);
      }
    }
    return interfaceChanged(original, draft);
  }

  function render(back) {
    const { side, who } = state;
    const player = players.find((u) => u.id === who);
    const groups = playerGroups(local, players, reports, who);
    const items = groups[side] ?? [];
    const current = items.find((g) => g.id === state.group) ?? items[0];
    const view = interfaceView(draft, who);
    const p = view.profile;
    const exempt = p?.exempt;
    const title = player?.name ?? t(who || "defaults");
    const own = (id) => player && (p.hide.has(id) || p.show.has(id));
    const source = (id) =>
      exempt ? "exempt" : view.parent(id) ? "parent" : own(id) ? "override" : player ? "inherited" : "";
    const stripe = (id) => (isGMOnly(id) || view.hides(id) ? "striped" : !exempt && p?.show.has(id) ? "shown" : "");
    function option(item, label = item.label, slot = false) {
      const id = item.id;
      if (isGMOnly(id)) {
        return `<div class="hel-tool hel-gm-only" data-stripe="striped" title="${escape(t("gmOnlyHint"))}">
          ${icon(item.icon)}<span>${escape(label)}</span><em>${t("gmOnly")}</em>${shield()}
        </div>`;
      }
      const hidden = view.hides(id);
      const disabled = exempt || view.parent(id);
      const hint = source(id);
      // The eye always reflects one binary choice. Profile provenance and GM stripes are informational.
      const autoHide = id === auto;
      const checked = autoHide ? hidden : !hidden;
      const image = autoHide ? (checked ? "toggle-on" : "toggle-off") : hidden ? "eye-slash" : "eye";
      const status = autoHide ? "" : game.i18n.localize(MODULE_ID + ".panel." + (hidden ? "hidden" : "visible"));
      const tip = [label, status, hint && t(hint)].filter(Boolean).join(" · ");
      return `<div class="hel-choice">
        <button type="button" class="hel-tool" data-hel-toggle="${escape(id)}" data-stripe="${stripe(id)}" title="${escape(tip)}"
          role="switch" aria-label="${escape(label)}" aria-checked="${checked}" ${disabled ? "disabled" : ""}>
          ${slot ? "" : icon(item.icon)}<span>${escape(slot ? id.split("slot")[1] : label)}${hint && !slot ? `<em>${t(hint)}</em>` : ""}</span>
          ${status && !slot ? `<em>${escape(status)}</em>` : ""}${icon("fa-solid fa-" + image)}
        </button>
        ${own(id) && !exempt ? `<button type="button" class="hel-inherit" data-hel-reset="${escape(id)}" title="${t("inherit")}" aria-label="${escape(t("inherit") + " · " + label)}">${icon("fa-solid fa-rotate-left")}</button>` : ""}
      </div>`;
    }
    const picker = (id, label) =>
      `<option value="${escape(id)}" ${id === who ? "selected" : ""}>${escape(label)}</option>`;
    const tabs = Object.entries(sides)
      .map(
        ([name, symbol]) => `
      <button type="button" class="hel-scope" data-side="${name}" aria-current="${name === side}">
      ${icon("fa-solid fa-" + symbol)}${t(name)}${count(groups[name]?.filter((g) => view.hides(g.id) || g.children.some((c) => view.hides(c.id))).length)}</button>`,
      )
      .join("");
    const list = items
      .map((g) => {
        const reserved = isGMOnly(g.id);
        const badge = reserved
          ? shield()
          : view.hides(g.id)
            ? icon("fa-solid fa-eye-slash")
            : count(g.children.filter((c) => view.hides(c.id)).length);
        return `<button type="button" class="hel-scope" data-group="${escape(g.id)}" aria-current="${g === current}" data-stripe="${stripe(g.id)}"
          ${reserved ? `aria-label="${escape(g.label + " · " + t("gmOnly"))}" title="${escape(t("gmOnlyHint"))}"` : ""}>
          ${icon(g.icon)}<span>${escape(g.label)}</span>${badge}
        </button>`;
      })
      .join("");
    const legend = (who === "personal" ? ["striped"] : player ? ["striped", "shown"] : ["striped", "shown", "mixed"])
      .map(
        (name) =>
          `<p class="hel-legend"><span class="hel-stripes" data-stripe="${name}"></span>${t(name === "striped" && who ? "hiddenHere" : name)}</p>`,
      )
      .join("");
    const live = player ? player.active && reports.has(who) : reports.size > 0;
    const nav = `<nav>${back}
      <small>${t("audience")}</small>
      <select aria-label="${t("audience")}" name="profile">${picker("", t("defaults"))}${players.map((u) => picker(u.id, u.name)).join("")}${picker("personal", t("personal"))}</select>
      ${player ? `<button type="button" class="hel-scope hel-exempt" data-cmd="exempt" aria-pressed="${exempt}">${icon("fa-solid fa-" + (exempt ? "toggle-off" : "toggle-on"))}${t(exempt ? "exempt" : "apply")}</button>` : ""}
      ${tabs}
      <div class="hel-key">${legend}${who === "personal" ? `<p class="hel-legend">${shield()}${t("gmOnly")}</p>` : ""}</div>
    </nav>`;
    const status = who === "personal" ? "local" : pending ? "loading" : live ? "live" : "estimate";
    const header = `<header><div class="hel-heading"><small>${t(side === "left" ? "groups" : side === "right" ? "tabs" : side)}</small>
        <button type="button" data-cmd="refresh" title="${t("refresh")}" aria-label="${t("refresh")}">${icon("fa-solid fa-arrows-rotate")}</button></div>
        <p class="hel-origin">${t(status)}</p></header>`;
    function details(g) {
      if (!g) return "";
      const reserved = isGMOnly(g.id);
      const parent = reserved
        ? `<p class="hel-gm-note">${shield()}${t("gmOnlyHint")}</p>`
        : g.heading || g.id === "ui/notifications"
          ? ""
          : option(g, t(side === "left" ? "group" : side === "right" ? "tab" : "whole"));
      const hotbar = g.id === "ui/hotbar";
      const slots = hotbar ? g.children.filter((c) => c.id.startsWith("ui/hotbar/slot")) : [];
      const choices = g.children
        .filter((c) => !slots.includes(c))
        .map((c) => option(c))
        .join("");
      const grid = slots
        .map(
          (slot, i) =>
            (i % 10 === 0 ? `<small>${t("page")} ${i / 10 + 1}</small>` : "") + option(slot, slot.label, true),
        )
        .join("");
      return `<small>${escape(title)}</small><h2>${escape(g.label)}</h2>
      ${parent}
      ${g.id === "right/settings" ? `<p class="hel-warn">${t("settingsHint")}</p>` : ""}
      ${!reserved && view.hides(g.id) && g.children.length ? `<p>${t("parentHint")}</p>` : ""}
      <div class="hel-items">
        ${hotbar ? option({ id: auto, label: t("auto"), icon: "fa-solid fa-hourglass" }) : ""}
        ${choices}${hotbar ? `<div class="hel-slots">${grid}</div>` : ""}
      </div>
      ${reserved ? "" : `<p class="hel-info">${icon("fa-solid fa-circle-info")}${t(who === "personal" ? "recovery" : "notice")}</p>`}`;
    }
    function summary(hidden) {
      return (
        Object.entries(groups)
          .flatMap(([name, entries]) =>
            entries.map((g) => {
              const group = !g.heading && g.id !== "ui/notifications" && view.hides(g.id) === hidden;
              const matches = g.children.filter((c) => view.hides(c.id) === hidden);
              if (!group && !matches.length) return "";
              const labels = matches.filter((c) => !c.id.includes("/slot")).map((c) => c.label);
              const slots = matches.filter((c) => c.id.includes("/slot")).map((c) => c.id.split("slot")[1]);
              if (slots.length) labels.push(t("slot") + " " + slots.join(", "));
              if (g.id === "ui/hotbar" && view.hidden.has(auto) && !view.hides(g.id)) labels.push(t("auto"));
              return `<button type="button" class="hel-report" data-side="${name}" data-group="${escape(g.id)}">
          <strong>${icon(g.icon)}${escape(g.label)}${isGMOnly(g.id) ? ` · ${shield()} ${t("gmOnly")}` : ""}</strong>
          <span>${escape(group && hidden ? t("whole") : labels.join(" · ") || t("whole"))}</span>
        </button>`;
            }),
          )
          .join("") || `<p>${t("none")}</p>`
      );
    }
    const report = side === "summary";
    return `<div class="hel-grid hel-bars">${nav}
      <main class="hel-editor">${header}${report ? `<h2>${t("hidden")}</h2>${summary(true)}` : list || `<p>${t("canvas")}</p>`}</main>
      <aside>${report ? `<small>${escape(title)}</small><h2>${t("visible")}</h2><p>${t("conditional")}</p><div class="hel-items">${summary(false)}</div>` : details(current)}</aside>
    </div>`;
  }
}
