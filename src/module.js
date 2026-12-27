import { registerControlQuery } from "./scripts/control-catalog.js";
import "./styles/module.scss";
import api from "./scripts/api.js";
import { MODULE_ID, MODULE_TITLE } from "./scripts/constants.js";
import { registerContextMenus } from "./scripts/context-menus.js";
import { directories, sidebarTabs } from "./scripts/hidden-entity-link-models.js";
import {
  renderNavigation,
  renderPlaylist,
  renderUserConfig,
  updateDirectoryRows,
} from "./scripts/hidden-entity-links.js";
import {
  configurePlayerMenu,
  watchControls,
  refreshControls,
  renderSceneControls,
  renderSidebar,
  renderTabActions,
} from "./scripts/controls.js";
import { watchLinks, refreshLinks, updatePresentation } from "./scripts/links.js";
import { registerSettings } from "./scripts/settings.js";
import { setting } from "./scripts/visibility.js";

const renderer = api.hiddenEntityLinks;
const renderDirectory = (app, html) => renderer.directoryRenderedHiddenEntityLinks(app, html);

function refresh(app, apply) {
  if (app?.rendered && app.element) apply(app, app.element);
}

function refreshDirectory(type, changes) {
  const directory = game.collections.get(type)?.directory;
  const apply = changes ? (_app, html) => updateDirectoryRows(type, html, changes) : renderDirectory;
  if (directory) {
    refresh(directory, apply);
    refresh(ui.sidebar?.popouts?.[directory.tabName], apply);
  }
  if (type === "Scene") {
    const allScenes = !changes || [...changes.values()].some((d) => d.documentName === "Folder");
    refresh(ui.nav, (app, html) => renderNavigation(app, html, allScenes ? null : changes));
  }
}

// Merge updates per frame. A directory-wide setting change supersedes individual edits.
const pending = new Map();

function queueDirectory(type, doc) {
  if (!directories[type]) return;
  if (!pending.has(type)) {
    if (doc && !setting("hide-" + directories[type])) return;
    pending.set(type, new Map());
    requestAnimationFrame(() => {
      const changes = pending.get(type);
      pending.delete(type);
      refreshDirectory(type, changes);
    });
  }
  if (!doc) pending.set(type, null);
  else pending.get(type)?.set(doc.documentName === "Folder" ? doc.uuid : doc.id, doc);
}

function refreshPlaylists() {
  refresh(ui.playlists, renderPlaylist);
  refresh(ui.sidebar?.popouts?.playlists, renderPlaylist);
}

function refreshSetting(key) {
  if (!game.ready) return;
  if (["hidden-controls", "interface-rules", "personal-controls", "hide-camera"].includes(key)) {
    if (game.user.isGM && (key === "hidden-controls" || key === "interface-rules")) refresh(ui.nav, renderNavigation);
    return refreshControls();
  }
  if (key === "replace-links") updatePresentation();
  if (
    key === "rules" ||
    key.includes("disguise-unreachable-links") ||
    key.startsWith("hide-") ||
    key.startsWith("level-permission-")
  )
    refreshLinks();
  if (key === "hide-soundtracks") return refreshPlaylists();
  if (key.startsWith("hide") && sidebarTabs.includes(key.slice(4))) return refreshControls();
  if (key.includes("scenes-nav")) return refresh(ui.nav, renderNavigation);
  const markerChange =
    game.user.isGM && ["no-background-only-symbol", "add-css-unhideshow", "replace-links"].includes(key);
  for (const [type, group] of Object.entries(directories)) {
    if (
      (key === "rules" && setting("hide-" + group)) ||
      key === "hide-" + group ||
      key === "level-permission-" + group ||
      (markerChange && setting("hide-" + group))
    ) {
      queueDirectory(type);
    }
  }
}

Hooks.once("init", () => {
  registerSettings(refreshSetting);
  registerControlQuery();
  game.keybindings?.register(MODULE_ID, "restoreUI", {
    name: MODULE_ID + ".setting.restoreUI.name",
    restricted: true,
    editable: [{ key: "KeyU", modifiers: ["Control", "Alt"] }],
    onDown: () => {
      void api.resetInterface();
      return true;
    },
  });
  for (const hook of ["createUser", "deleteUser", "updateUser"])
    Hooks.on(hook, (_user, data) => {
      if (!game.ready) return;
      const membership = hook !== "updateUser" || "role" in data;
      if (membership) refreshControls();
      if (game.user.isGM && (membership || "name" in data)) refresh(ui.nav, renderNavigation);
    });
  game.modules.get(MODULE_ID).api = api;
  registerContextMenus();
  Hooks.on("renderDocumentDirectory", renderDirectory);
  Hooks.on("renderSceneNavigation", (app, html) => renderNavigation(app, html));
  Hooks.on("renderSidebar", renderSidebar);
  Hooks.on("renderAbstractSidebarTab", renderTabActions);
  Hooks.on("renderSceneControls", renderSceneControls);
  Hooks.on("renderPlaylistDirectory", renderPlaylist);
  Hooks.on("getUserContextOptions", configurePlayerMenu);
  Hooks.on("renderUserConfig", renderUserConfig);
  for (const sheet of [
    "ChatMessageHTML",
    "JournalEntrySheet",
    "JournalEntryPageSheet",
    "ActorSheetV2",
    "ItemSheetV2",
  ]) {
    Hooks.on("render" + sheet, (app, html) => renderer.hideRenderedHiddenEntityLinks(app, html));
  }

  // Foundry broadcasts document updates to connected clients. Flag changes alone need not redraw a directory.
  for (const type of [...Object.keys(directories), "Folder", "JournalEntryPage"]) {
    Hooks.on("update" + type, (doc, changes) => {
      if (doc.pack) return;
      if (!(changes.flags?.[MODULE_ID] || changes.ownership || "folder" in changes)) {
        if (type === "Scene" && ("navigation" in changes || "active" in changes)) refresh(ui.nav, renderNavigation);
        return;
      }
      refreshLinks(type === "Folder" ? undefined : doc.uuid);
      if (doc.parent) return;
      if (type === "Folder") queueDirectory(doc.type, doc);
      else queueDirectory(type, doc);
    });
  }
});

Hooks.once("ready", () => {
  for (const type of Object.keys(directories)) refreshDirectory(type);
  watchLinks();
  watchControls();
  refreshControls();
  refreshPlaylists();
  if (setting("debug")) console.debug(MODULE_TITLE, "Ready", game.version);
});
