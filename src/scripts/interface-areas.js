import { MODULE_ID } from "./constants.js";

const t = (name) => game.i18n.localize(MODULE_ID + ".controls." + name);
const group = (name, icon, selector, children = [], module) => ({
  name,
  icon: "fa-solid fa-" + icon,
  selector,
  children,
  module,
});
const action = (part, name) => [name, part + ' [data-action="' + name + '"]'];
const hud = "#token-hud";
const bar = "#hotbar";

// Carolingian mounts these navigation controls outside Foundry's navigation element.
const expandNavigation = "#scene-navigation-expand, #crlngn-scene-navigation-expand";
const scrollNavigation = "#ui-left .crlngn-btn:is(.ui-nav-left, .ui-nav-right)";
/** Already covered by the navigation settings, including controls inserted after render. */
export const navigationControls = expandNavigation + ", " + scrollNavigation;

// Only these hard-coded selectors ever enter a stylesheet. Module buttons use DOM references.
const areas = [
  group("navigation", "map", "#scene-navigation", [
    ["expand", expandNavigation],
    ["scenes", "#scene-navigation-viewed, #scene-navigation-active, #scene-navigation-inactive, " + scrollNavigation],
    ["levels", "#scene-navigation-levels"],
  ]),
  group("toolbelt", "toolbox", "#scene-controls"),
  group("sidebar", "table-columns", "#sidebar, #chat-notifications, #chat-controls, #chat-message", [
    ["collapse", '#sidebar-tabs [data-action="toggleState"]'],
  ]),
  group("players", "users", "#players", [
    ["stats", "#latency, #fps"],
    ["expandPlayers", "#players-expand"],
    ["playerConfig", null],
  ]),
  group("camera", "video", "#camera-views"),
  group("hotbar", "grip", bar, [
    ...["lock", "clear", "menu", "mute"].map((id) => action(bar, id)),
    ["pages", "#hotbar-page-controls"],
    ...Array.from({ length: 50 }, (_, i) => ["slot" + (i + 1), '#action-bar .slot[data-slot="' + (i + 1) + '"]']),
  ]),
  group("token", "user-circle", hud, [
    ...["effects", "movementActions", "levels"].map((id) => [id, hud + ' button[data-palette="' + id + '"]']),
    ...["target", "combat", "config", "visibility", "locked", "sort"].map((id) => action(hud, id)),
  ]),
  group("notifications", "bell", null, [
    ["info", "#notifications .notification.info, #notifications .notification.warning"],
    ["errors", "#notifications .notification.error"],
  ]),
  group("boss", "skull", "#boss-bar", [], "bossbar"),
  group(
    "tah",
    "bolt",
    "#token-action-hud-app, #token-action-hud, #token-action-hud-popover",
    [],
    "token-action-hud-core",
  ),
];
const sections = {
  chat: [
    ["log", "#chat .chat-log, #chat-notifications .chat-log, .chat-popout .chat-log"],
    ["input", "#chat-message"],
    ["chatMenu", "#chat-controls, #chat-message .editor-menu, #chat-message .menu"],
  ],
  settings: [
    ["moduleCount", "#settings .info .modules"],
    ["help", "#settings section.documentation"],
  ],
};

function choice(prefix, name, selector) {
  const label = name.startsWith("slot") ? t("slot") + " " + name.slice(4) : t(name);
  return { id: prefix + "/" + name, label, selector };
}

/** Include conditional panels before their first render and expose all five hotbar pages. */
export function interfaceGroups() {
  return areas
    .filter((a) => !a.module || game.modules?.get(a.module)?.active)
    .map((a) => {
      const id = "ui/" + a.name;
      return {
        id,
        icon: a.icon,
        label: t(a.name),
        selector: a.selector,
        children: a.children.map(([name, s]) => choice(id, name, s)),
      };
    });
}

/** Additional chat and settings areas are children of their tab. */
export function tabSections(tab) {
  return (sections[tab] ?? []).map(([name, s]) => choice("right/" + tab, name, s));
}

const colors = { striped: ["#ffd238", "#54401a"], shown: ["#75c2ff", "#173c60"], mixed: ["#ff7979", "#66232d"] };

/** Match transient HUDs, macro slots and toasts immediately without observing message or sheet contents. */
export function styleInterface(status) {
  if (!globalThis.document?.head) return;
  const id = MODULE_ID + "-areas";
  let sheet = document.getElementById(id);
  const css = [];
  const apply = (key, selector, large = false) => {
    if (!selector) return;
    const { hide, stripe } = status(key);
    if (hide || (key === "ui/camera" && game.settings.get(MODULE_ID, "hide-camera"))) {
      css.push(selector + "{display:none!important}");
    } else if (stripe) {
      const [edge, tint] = colors[stripe];
      const width = large ? "6px" : "100%";
      css.push(
        selector +
          "{outline:1px solid " +
          edge +
          "!important;outline-offset:-1px;background-image:repeating-linear-gradient(135deg,#121117 0 6px," +
          tint +
          " 6px 12px)!important;background-repeat:no-repeat!important;background-size:" +
          width +
          " 100%!important}",
      );
    }
  };
  for (const area of areas) {
    if (area.module && !game.modules?.get(area.module)?.active) continue;
    const key = "ui/" + area.name;
    apply(key, area.selector, true);
    for (const [name, selector] of area.children)
      apply(key + "/" + name, selector, area.name === "notifications" || name === "scenes");
  }
  for (const [tab, children] of Object.entries(sections)) {
    for (const [name, selector] of children) apply("right/" + tab + "/" + name, selector, true);
  }
  if (status("ui/hotbar/auto").hide && !status("ui/hotbar").hide) {
    css.push(
      "#hotbar{transition:translate .18s ease}#hotbar:not(:hover,:focus-within){translate:0 calc(100% - 9px);transition-delay:2.5s}",
    );
  }
  if (!css.length) return sheet?.remove();
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = id;
    document.head.append(sheet);
  }
  sheet.textContent = css.join("\n");
}
