import { MODULE_ID } from "./constants.js";
import { controlGroups } from "./controls.js";

const queryName = MODULE_ID + ".controls";
const sides = ["left", "right", "areas"];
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

function available(id, user) {
  if (gmOnly.has(id)) return false;
  if (id === "left/drawings") return user?.can?.("DRAWING_CREATE") ?? false;
  if (id === "left/regions") return user?.can?.("REGION_CREATE") ?? true;
  if (id.startsWith("right/") && id.includes("/createFolder/")) return false;
  if (/^right\/combat\/(createCombat|rollAll|rollNPC)\//.test(id)) return false;
  if (id.startsWith("right/placeables/tab/") && /\/(walls|tiles|lighting|sounds)$/.test(id)) return false;
  if (id.includes("/createEntry/")) {
    const type = ui[id.split("/")[1]]?.collection?.documentClass;
    return !!(user && type?.canUserCreate?.(user));
  }
  return true;
}

// The query carries toolbar metadata only. Never return DOM, message text, macros or document data.
function describe(item) {
  return [item.id, String(item.label ?? "").slice(0, 100), String(item.icon ?? "").slice(0, 120)];
}

/** Only an authenticated GM may request a player's mounted controls. */
export function registerControlQuery() {
  if (!globalThis.CONFIG?.queries) return;
  globalThis.CONFIG.queries[queryName] = (_data, { user }) => {
    if (!user?.isGM || game.user.isGM || !game.ready) return null;
    const groups = controlGroups();
    return sides.flatMap((side) =>
      groups[side].filter((g) => !g.id.startsWith("ui/")).map((g) => [side, describe(g), g.children.map(describe)]),
    );
  };
}

function itemFrom(data) {
  if (!Array.isArray(data)) return;
  const [id, label, icon] = data;
  if (
    typeof id !== "string" ||
    id.length > 280 ||
    !/^[-\w%/.'!~()*]+$/.test(id) ||
    typeof label !== "string" ||
    typeof icon !== "string"
  )
    return;
  return { id, label: label.slice(0, 100), icon: /^[\w -]+$/.test(icon) ? icon.slice(0, 120) : "" };
}

function parse(response) {
  if (!Array.isArray(response)) return;
  const groups = [];
  for (const entry of response.slice(0, 150)) {
    if (!Array.isArray(entry)) continue;
    const [side, data, children] = entry;
    const group = itemFrom(data);
    if (!group || !sides.includes(side) || !Array.isArray(children)) continue;
    const heading = group.id === "extra/" + (side === "areas" ? "middle" : side);
    if (!heading && (side === "areas" || !group.id.startsWith(side + "/") || group.id.split("/").length !== 2))
      continue;
    const items = children
      .slice(0, 200)
      .map(itemFrom)
      .filter((item) => item?.id.startsWith(group.id + "/"));
    groups.push({ side, ...group, heading, children: items });
  }
  return groups;
}

/** Query once on opening or refreshing. Missing clients fall back to known Foundry role restrictions. */
export async function inspectControls(user) {
  if (!game.user.isGM || user.isGM || !user.active || !user.query) return;
  try {
    return parse(await user.query(queryName, {}, { timeout: 4000 }));
  } catch {
    // A user may disconnect or still be loading the world.
    return undefined;
  }
}

/** Merge available controls for defaults, or isolate one player's view. Never use received selectors. */
export function playerGroups(local, players, reports, who) {
  if (who === "personal") return local;
  const users = who ? players.filter((u) => u.id === who) : players;
  const live = users.flatMap((u) => (u.active ? (reports.get(u.id) ?? []) : []));
  const groups = { left: [], right: [], areas: [] };
  const known = new Map();
  for (const side of sides)
    for (const group of local[side]) {
      known.set(group.id, group);
      for (const child of group.children) known.set(child.id, child);
    }
  function add(side, group, children) {
    if (gmOnly.has(group.id)) return;
    let entry = groups[side].find((g) => g.id === group.id);
    if (!entry) {
      entry = { ...(known.get(group.id) ?? group), children: [] };
      groups[side].push(entry);
    }
    for (const child of children) {
      if (gmOnly.has(child.id) || entry.children.some((c) => c.id === child.id)) continue;
      entry.children.push(known.get(child.id) ?? child);
    }
  }
  for (const group of live) add(group.side, group, group.children);
  const fallback = (id) => (users.length ? users.some((u) => available(id, u)) : available(id));
  for (const side of sides)
    for (const group of local[side]) {
      if (group.id.startsWith("ui/") || (!live.length && fallback(group.id))) {
        add(
          side,
          group,
          group.children.filter((c) => fallback(c.id)),
        );
      }
    }
  return groups;
}
