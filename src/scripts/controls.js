import { MODULE_ID } from "./constants.js";
import { controlKey as key, controlStatus, interfaceRules, hiddenControls, saveControls } from "./control-rules.js";
import { interfaceGroups, navigationControls, styleInterface, tabSections } from "./interface-areas.js";

export { hiddenControls, saveControls };
const hidden = MODULE_ID + "-hidden";
const tabs = "#sidebar-tabs :is(button,a,[role=tab],.ui-control)[data-tab]";
const activeClasses = ["striped", "shown", "mixed"];
let cached;
function snapshot() {
  const rules = interfaceRules();
  const status = controlStatus(rules);
  const keys = new Set([...rules.defaults, ...rules.personal.hide]);
  for (const p of rules.profiles.values()) for (const id of [...p.hide, ...p.show]) keys.add(id);
  const affected = new Set(
    [...keys].filter((k) => k.startsWith("right/") && k.split("/").length > 2).map((k) => k.split("/")[1]),
  );
  // These tabs have native GM-only actions even when no visibility rules are set.
  if (game.user.isGM) {
    affected.add("scenes");
    affected.add("settings");
  }
  return { status, affected };
}
function current() {
  if (!game.ready) return snapshot();
  return (cached ??= snapshot());
}

function mark(button, state, container = button) {
  container.classList.toggle(hidden, state.hide);
  for (const name of activeClasses) button.classList.toggle(MODULE_ID + "-" + name, state.stripe === name);
}

/** Mark or hide scene groups and their active tools without changing the registered tools. */
export function renderSceneControls(app, html) {
  const { status } = current();
  const active = app.control?.name;
  for (const button of html.querySelectorAll("button[data-control]")) {
    mark(button, status(key("left", button.dataset.control)), button.closest("li") ?? button);
  }
  if (!active) return;
  for (const button of html.querySelectorAll("button[data-tool]")) {
    mark(button, status(key("left", active, button.dataset.tool)), button.closest("li") ?? button);
  }
}

/** Limit discovery to toolbar actions. Never walk chat messages, document entries or journal content. */
function actions(tab, html) {
  const selector =
    tab === "settings"
      ? 'button[data-action="openApp"][data-app]'
      : tab === "placeables"
        ? 'button[data-action="tab"][data-tab], header button[data-action], search button[data-action]'
        : tab === "combat"
          ? "header button[data-action], footer button[data-action]"
          : tab === "dice-so-nice"
            ? "button[data-action]"
            : tab === "chat"
              ? 'button[data-action="jumpToBottom"]'
              : '.directory-header button[data-action], .directory-header input[type="search"], button[data-action="pinCurrentlyPlaying"]';
  const items = [];
  for (const button of html.querySelectorAll(selector)) {
    if (button.closest(".directory-item, .message, .chat-message, .combatant, .directory-list")) continue;
    const { action = "searchField", app, tab: subtab } = button.dataset;
    if (!action || (action === "tab" && !subtab)) continue;
    const id = key("right", tab, action, app ?? subtab ?? "");
    items.push({ id, button });
  }
  return items;
}

const filtered = new WeakSet();
/** Update a mounted sidebar tab or popout, skipping action discovery on unaffected tabs. */
export function renderTabActions(app, html) {
  const tab = app.tabName;
  if (!tab) return;

  const { status, affected } = current();
  html.classList.toggle(hidden, status(key("right", tab)).hide);
  const active = affected.has(encodeURIComponent(tab));
  if (!active && !filtered.has(html)) return;
  for (const { id, button } of actions(tab, html)) mark(button, status(id));
  if (active) filtered.add(html);
  else filtered.delete(html);
}

// A module can hide a tab through its parent, without changing the button itself.
function availableTab(button) {
  if (button.disabled || button.closest(`.${hidden}, [hidden], [inert], [aria-hidden="true"], [aria-disabled="true"]`))
    return false;
  return button.checkVisibility({ visibilityProperty: true });
}

/** Hide selected tabs and popouts and move off a hidden active tab if a fallback exists. */
export function renderSidebar(app, html) {
  const { status } = current();
  const buttons = [...html.querySelectorAll(tabs)];
  for (const button of buttons) {
    const tab = button.dataset.tab;
    const state = status(key("right", tab));
    mark(button, state, button.closest("li") ?? button);
    ui[tab]?.element?.classList.toggle(hidden, state.hide);
    app.popouts?.[tab]?.element?.classList.toggle(hidden, state.hide);
  }
  const active = buttons.find((button) => button.dataset.tab === app.tabGroups?.primary);
  if (!active?.closest("." + hidden)) return;
  // Let other render hooks finish filtering and sorting before reading the visible tab order.
  requestAnimationFrame(() => {
    if (!active.isConnected || app.tabGroups.primary !== active.dataset.tab || !active.closest("." + hidden)) return;
    const fallback = [...html.querySelectorAll(tabs)].find(availableTab);
    if (fallback) app.changeTab(fallback.dataset.tab, "primary");
  });
}

/** Preserve the native context predicate, including its checks for other players. */
export function configurePlayerMenu(_app, entries) {
  const item = entries.find((entry) => entry.label === "PLAYERS.ConfigTitle");
  if (!item) return;
  const original = item.visible;
  item.visible = function (...args) {
    return (
      !current().status("ui/players/playerConfig").hide &&
      (typeof original === "function" ? original.apply(this, args) : original !== false)
    );
  };
  const { stripe } = current().status("ui/players/playerConfig");
  if (stripe && typeof item.icon === "string") item.icon += " " + MODULE_ID + "-" + stripe;
}

const extraSelector =
  "button, [role=button], .ui-control, .control-tool, a.control-icon, .tool[data-tool], a[data-action]";
const skip =
  ".directory-item,.directory-list,.chat-log,.chat-message,.combatant,.application.sheet,#chat-message,#scene-navigation,#hotbar,#players,#sidebar-tabs [data-tab],#sidebar-tabs [data-action=toggleState],#scene-controls button:is([data-control],[data-tool])," +
  navigationControls;

// Find buttons mounted directly in an interface column, even outside the native control registry.
function extras() {
  const found = [];
  if (!globalThis.document?.getElementById) return found;
  for (const side of ["left", "right", "middle"]) {
    const root = document.getElementById("ui-" + side);
    if (!root) continue;
    // Prune the entire sidebar content, including long directories and rendered chat.
    const tree = document.createTreeWalker(root, 1, {
      acceptNode(node) {
        if (
          node.matches(
            "#sidebar,.directory-list,.chat-log,#chat-message,#players,#scene-navigation,#hotbar,.application.sheet",
          )
        )
          return 2;
        return node.matches(extraSelector) ? 1 : 3;
      },
    });
    const buttons = side === "right" ? [...root.querySelectorAll("#sidebar-tabs :is(" + extraSelector + ")")] : [];
    while (tree.nextNode()) buttons.push(tree.currentNode);
    for (const button of buttons) {
      if (button.closest(skip)) continue;
      if (button.closest("#sidebar") && !button.closest("#sidebar-tabs")) continue;
      const { action, tool, control, tab, mode, slot } = button.dataset;
      const name =
        button.id ||
        tool ||
        control ||
        tab ||
        action ||
        button.getAttribute("name") ||
        button.dataset.tooltip ||
        [...button.classList].find(
          (name) => name.startsWith("fa-") && !["fa-solid", "fa-regular", "fa-light", "fa-duotone"].includes(name),
        ) ||
        button.getAttribute("aria-label");
      if (!name || name.length > 100) continue;
      const owner = button.parentElement.closest("[id]")?.id || side;
      const id = key("extra", side, owner, name, mode || slot || "");
      found.push({ button, id, side });
    }
  }
  return found;
}

function applyExtras() {
  const { status } = current();
  for (const { id, button } of extras())
    mark(
      button,
      status(id),
      button.parentElement.matches("li") && button.parentElement.childElementCount === 1
        ? button.parentElement
        : button,
    );
}

/** Reapply directly to mounted UI and popouts. No canvas tools or native access are changed. */
export function refreshControls() {
  cached = undefined;
  const side = ui.sidebar;
  styleInterface(current().status);
  applyExtras();
  if (ui.controls?.rendered) renderSceneControls(ui.controls, ui.controls.element);
  if (!side?.rendered) return;
  renderSidebar(side, side.element);
  for (const button of side.element.querySelectorAll(tabs)) {
    const tab = button.dataset.tab;
    for (const app of [ui[tab], side.popouts?.[tab]]) if (app?.rendered) renderTabActions(app, app.element);
  }
}

/** Batch late toolbar insertions and ignore mutations inside content and the editor itself. */
export function watchControls() {
  const root = globalThis.document?.getElementById?.("interface");
  if (!root) return;
  let queued = false;
  const ignore =
    ".directory-list, .chat-log, .chat-message, .combatant, #chat-message, #scene-navigation, #hotbar, #players, #notifications";
  const observer = new MutationObserver((records) => {
    if (queued) return;
    const changed = records.some((record) => {
      if (record.target.closest(ignore)) return false;
      return [...record.addedNodes, ...record.removedNodes].some(
        (node) =>
          node.nodeType === 1 &&
          !node.matches(ignore) &&
          (node.matches(extraSelector) || node.querySelector(extraSelector)),
      );
    });
    if (!changed) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      applyExtras();
      const { affected } = current();
      if (affected.size)
        for (const button of ui.sidebar?.element?.querySelectorAll(tabs) ?? []) {
          const tab = button.dataset.tab;
          if (!affected.has(encodeURIComponent(tab))) continue;
          const app = ui[tab];
          if (app?.rendered) renderTabActions(app, app.element);
        }
      if (ui.controls?.rendered) renderSceneControls(ui.controls, ui.controls.element);
      if (ui.sidebar?.rendered) renderSidebar(ui.sidebar, ui.sidebar.element);
      document
        .querySelectorAll(".hel-window .hel-bars")
        .forEach((el) => el.dispatchEvent(new Event("hel-controls", { bubbles: true })));
    });
  });
  observer.observe(root, { childList: true, subtree: true });
}

function buttonInfo(button) {
  if (button.type === "search")
    return {
      icon: "fa-solid fa-magnifying-glass",
      label: button.placeholder || game.i18n.localize(MODULE_ID + ".controls.search"),
    };
  const icon = button.querySelector("i") ?? button;
  return {
    icon: [...icon.classList].filter((cls) => /^fa[srlbdt]?$|^fa-[a-z0-9-]+$/.test(cls)).join(" "),
    label:
      button.getAttribute("aria-label") ||
      button.textContent.trim() ||
      button.dataset.tooltipText ||
      button.dataset.app ||
      button.dataset.action ||
      button.dataset.tool ||
      button.id ||
      button.dataset.tooltip ||
      button.dataset.tab ||
      button.dataset.control,
  };
}

/** Use the GM's actual available control groups and tools, including those registered by other modules. */
export function controlGroups() {
  const left = [];
  const right = [];
  const scene = ui.controls;
  if (scene?.rendered)
    for (const button of scene.element.querySelectorAll("button[data-control]")) {
      const id = button.dataset.control;
      const tools = Object.values(scene.controls?.[id]?.tools ?? {})
        .filter((tool) => tool.visible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      left.push({
        id: key("left", id),
        ...buttonInfo(button),
        children: tools.map((tool) => ({
          id: key("left", id, tool.name),
          icon: tool.icon,
          label: tool.title ? game.i18n.localize(tool.title) : tool.name,
        })),
      });
    }
  const active = left.find((group) => group.id === key("left", scene?.control?.name));
  if (active) {
    for (const button of scene.element.querySelectorAll("button[data-tool]")) {
      const id = key("left", scene.control.name, button.dataset.tool);
      if (!active.children.some((tool) => tool.id === id)) active.children.push({ id, ...buttonInfo(button) });
    }
  }
  for (const button of ui.sidebar?.element?.querySelectorAll(tabs) ?? []) {
    const tab = button.dataset.tab;
    const children = new Map(tabSections(tab).map((item) => [item.id, item]));
    const html = ui[tab]?.element;
    if (html) for (const { id, button: action } of actions(tab, html)) children.set(id, { id, ...buttonInfo(action) });
    right.push({ id: key("right", tab), ...buttonInfo(button), children: [...children.values()] });
  }
  const areas = interfaceGroups();
  const additional = extras();

  for (const side of ["left", "right", "middle"]) {
    const unique = new Map();
    for (const { button, id, side: location } of additional)
      if (side === location) unique.set(id, { id, ...buttonInfo(button) });
    if (unique.size)
      (side === "left" ? left : side === "right" ? right : areas).push({
        id: "extra/" + side,
        heading: true,
        label: game.i18n.localize(MODULE_ID + ".controls.extra"),
        icon: "fa-solid fa-puzzle-piece",
        children: [...unique.values()],
      });
  }
  return { left, right, areas };
}
