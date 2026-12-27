import { MODULE_ID } from "./constants.js";
import { sidebarTabs } from "./hidden-entity-link-models.js";

const get = (name) => game.settings.get(MODULE_ID, name);
const put = (name, value) => game.settings.set(MODULE_ID, name, value);

/** Escape each segment separately so names from modules cannot change the path hierarchy. */
export const controlKey = (...parts) => parts.map(encodeURIComponent).join("/");
const tabSettings = new Map(sidebarTabs.map((tab) => [controlKey("right", tab), "hide" + tab]));
const expandNavigation = "ui/navigation/expand";
const legacyExpand = "extra/left/ui-left-column-2/crlngn-scene-navigation-expand/";

// Before the toggle was recognized, it could be saved as an additional left button.
function controlSet(values, before, after) {
  const keys = new Set(values);
  // Keep the original key on disk when saving unrelated changes.
  if (before && before.has(expandNavigation) === after.has(expandNavigation)) return keys;
  if (keys.has(legacyExpand) && game.modules?.get("crlngn-ui")?.active) {
    keys.delete(legacyExpand);
    keys.add(expandNavigation);
  }
  return keys;
}

// Absence from a player's current toolbar alone does not establish a GM restriction.
const gmOnly = new Set([
  "left/stairways",
  "left/tiles",
  "left/walls",
  "left/lighting",
  "left/sounds",
  "left/tokens/unconstrainedMovement",
  "right/scenes",
  "right/settings/openApp/world",
  "right/settings/openApp/players",
  "right/settings/openApp/invitations",
  "right/settings/openApp/setup",
  "ui/token/locked",
  "ui/token/visibility",
]);

/** A GM-only group also reserves all of its tools, including late additions. */
export function isGMOnly(id) {
  const end = id.indexOf("/", id.indexOf("/") + 1);
  return gmOnly.has(id) || (end !== -1 && gmOnly.has(id.slice(0, end)));
}

/** Keep the original per-tab settings when upgrading a world. */
export function hiddenControls() {
  const values = controlSet(get("hidden-controls"));
  for (const [id, name] of tabSettings) if (get(name)) values.add(id);
  return values;
}

/** Merge only edited controls so unrelated changes from another GM survive. */
export async function saveControls(original, selected) {
  if (!game.user.isGM) return;
  const current = controlSet(get("hidden-controls"), original, selected);
  let changed = false;
  for (const id of new Set([...original, ...selected])) {
    const hide = selected.has(id);
    if (original.has(id) === hide) continue;
    const name = tabSettings.get(id);
    if (name) await put(name, hide);
    else {
      if (hide) current.add(id);
      else current.delete(id);
      changed = true;
    }
  }
  if (changed) await put("hidden-controls", [...current]);
}

/** A sparse set of overrides. An exemption suspends overrides without deleting them. */
export function interfaceProfile(values = {}) {
  return { hide: controlSet(values.hide), show: controlSet(values.show), exempt: !!values.exempt };
}

/** Read the shared and personal rules once per render or editing session. */
export function interfaceRules() {
  const players = (game.users?.contents ?? [...(game.users?.values?.() ?? [])]).filter((u) => !u.isGM);
  const saved = get("interface-rules") ?? {};
  const profiles = new Map(players.map((u) => [u.id, interfaceProfile(saved[u.id])]));
  if (!game.user.isGM && !profiles.has(game.user.id)) profiles.set(game.user.id, interfaceProfile(saved[game.user.id]));
  const personal = interfaceProfile({ hide: get("personal-controls") });
  return { defaults: hiddenControls(), players, profiles, personal };
}

function parents(id) {
  const [side, group, action] = id.split("/");
  const path = [];
  if (action) path.push(side + "/" + group);
  if (side === "left") path.push("ui/toolbelt");
  if (side === "right") path.push("ui/sidebar");
  return path;
}

/** Resolve one profile, respecting hidden containers before child exceptions. */
export function interfaceView(rules, who) {
  const personal = who === "personal";
  const profile = personal ? rules.personal : rules.profiles.get(who);
  const hidden = new Set(personal || profile?.exempt ? [] : rules.defaults);
  if (profile && !profile.exempt) {
    // Older GM profiles could hide a tool that is now read-only. Leave stored preferences intact.
    for (const id of profile.hide) if (!personal || !isGMOnly(id)) hidden.add(id);
    for (const id of profile.show) hidden.delete(id);
  }
  const parent = (id) => parents(id).find((p) => hidden.has(p));
  const hides = (id) => hidden.has(id) || !!parent(id);
  return {
    hidden,
    profile,
    /** Locate a hidden ancestor, if any. */
    parent,
    /** Include parent visibility in the result. */
    hides,
  };
}

/** Compute the local state and the GM's aggregate stripes without modifying native controls. */
export function controlStatus(rules = interfaceRules()) {
  const gm = game.user.isGM;
  const self = interfaceView(rules, gm ? "personal" : game.user.id);
  const views = gm ? rules.players.map((u) => interfaceView(rules, u.id)) : [];
  if (gm && !views.length) views.push(interfaceView(rules));
  const cache = new Map();
  return (id) => {
    if (cache.has(id)) return cache.get(id);
    const hide = self.hides(id);
    let stripe = "";
    if (gm && isGMOnly(id)) stripe = "striped";
    else if (gm && !hide) {
      const count = views.filter((view) => view.hides(id)).length;
      if (count) stripe = count === views.length ? "striped" : "mixed";
      else if (views.some((view) => !view.profile?.exempt && view.profile?.show.has(id))) stripe = "shown";
    }
    const value = { hide, stripe };
    cache.set(id, value);
    return value;
  };
}

/** Evaluate only the sidebar and its tab for a document preview, even for an offline player. */
export function tabHidden(tab, user) {
  if (!tab || user.isGM) return false;
  const profile = get("interface-rules")?.[user.id];
  if (profile?.exempt) return false;
  const hidden = get("hidden-controls") ?? [];
  const hide = (id, base) => !profile?.show?.includes(id) && !!(profile?.hide?.includes(id) || base);
  return hide("ui/sidebar", hidden.includes("ui/sidebar")) || hide(controlKey("right", tab), get("hide" + tab));
}

function patchSet(saved, before, after) {
  const merged = controlSet(saved, before, after);
  for (const id of before) if (!after.has(id)) merged.delete(id);
  for (const id of after) if (!before.has(id)) merged.add(id);
  return [...merged];
}

function differs(a, b) {
  return a.size !== b.size || [...a].some((id) => !b.has(id));
}
function changed(a, b) {
  return a.exempt !== b.exempt || differs(a.hide, b.hide) || differs(a.show, b.show);
}

/** Compare draft and saved choices across all profiles, ignoring selection and sort order. */
export function interfaceChanged(before, after) {
  return (
    differs(before.defaults, after.defaults) ||
    changed(before.personal, after.personal) ||
    [...before.profiles].some(([id, p]) => changed(p, after.profiles.get(id)))
  );
}

/** Save just the changed fields. Personal controls stay on the GM's client. */
export async function saveInterface(before, after) {
  if (!game.user.isGM) return;
  await saveControls(before.defaults, after.defaults);
  const profiles = { ...get("interface-rules") };
  let dirty = false;
  for (const [id, p] of before.profiles) {
    const next = after.profiles.get(id);
    if (!changed(p, next)) continue;
    const current = profiles[id] ?? {};
    const hide = patchSet(current.hide, p.hide, next.hide);
    const show = patchSet(current.show, p.show, next.show);
    const exempt = p.exempt === next.exempt ? !!current.exempt : next.exempt;
    if (hide.length || show.length || exempt) profiles[id] = { hide, show, exempt };
    else delete profiles[id];
    dirty = true;
  }
  if (dirty) await put("interface-rules", profiles);
  if (changed(before.personal, after.personal))
    await put("personal-controls", patchSet(get("personal-controls"), before.personal.hide, after.personal.hide));
}
