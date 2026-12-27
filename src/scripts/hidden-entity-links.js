import { MODULE_ID } from "./constants.js";
import { directories, sidebarTabs } from "./hidden-entity-link-models.js";
import {
  ruleContext,
  markerKind,
  hiddenInPath,
  hiddenByRule,
  hideNavigation,
  matchesFilter,
  navigationRule,
  setting,
} from "./visibility.js";

import { renderLinks } from "./links.js";
const hidden = MODULE_ID + "-hidden";
const marker = MODULE_ID + "-marker";
const symbol = MODULE_ID + "-symbol";

// The sidebar and each popout have separate DOM trees. Never cache permission decisions.
const indexes = new WeakMap();

const badgeIcons = {
  secret: "lock",
  block: "link-slash",
  merchant: "link",
  text: "font",
  mask: "eye-slash",
  hidden: "folder-closed",
  show: "check",
  inherit: "turn-up",
};
const badges = new WeakMap();

function clearRow(row) {
  row.classList.remove(hidden, marker, symbol);
  delete row.dataset.helState;
  delete row.dataset.helKind;
  badges.get(row)?.remove();
  badges.delete(row);
}

/** Apply the same GM-only badge and stripe pattern in the directory and draft preview. */
export function renderGMMarker(row, doc, context, compact, markInherited) {
  const kind = markerKind(doc, context, markInherited);
  if (!kind) {
    if (row.hasAttribute("data-hel-state")) clearRow(row);
    return;
  }
  const folder = doc.documentName === "Folder";
  const host = folder ? row.querySelector(":scope > .folder-header") : row;
  if (!host) return;
  const override = doc.getFlag(MODULE_ID, "hidden");
  const state = override === true ? "hide" : override === false ? "show" : "inherit";
  if (row.dataset.helState !== state) row.dataset.helState = state;
  row.classList.toggle(symbol, compact);
  const previous = badges.get(row);
  if (row.dataset.helKind === kind && previous?.parentElement === host) return;
  previous?.remove();
  row.classList.add(marker);
  row.dataset.helKind = kind;
  const badge = row.ownerDocument.createElement("span");
  badge.className = "hel-badge";
  badge.title = game.i18n.localize(MODULE_ID + ".panel." + kind);
  const icon = row.ownerDocument.createElement("i");
  icon.className = "fa-solid fa-" + badgeIcons[kind];
  icon.setAttribute("aria-hidden", "true");
  const label = row.ownerDocument.createElement("span");
  label.textContent = badge.title;
  badge.append(icon, label);
  host.insertBefore(badge, folder ? host.querySelector("button") : null);
  badges.set(row, badge);
}

function rowRenderer(type) {
  const context = ruleContext(type);
  if (!context) return null;
  const user = game.user;
  if (!user.isGM) {
    return (row, doc) => {
      row.classList.toggle(hidden, hiddenByRule(doc, user, context));
    };
  }
  const inherited = setting("add-css-unhideshow");
  const compact = setting("no-background-only-symbol");
  return (row, doc) => renderGMMarker(row, doc, context, compact, inherited);
}

function indexRows(html, visit) {
  const index = { entries: new Map(), folders: new Map() };
  for (const row of html.querySelectorAll(".directory-item[data-entry-id], .directory-item[data-folder-id]")) {
    const entryId = row.getAttribute("data-entry-id");
    const id = entryId ?? row.getAttribute("data-folder-id");
    (entryId ? index.entries : index.folders).set(id, row);
    visit?.(row, id, !entryId);
  }
  indexes.set(html, index);
  return index;
}

/** Refresh only the changed rows. A partial redraw can invalidate the directory's previous index. */
export function updateDirectoryRows(type, html, docs) {
  const mark = rowRenderer(type) ?? clearRow;
  let index = indexes.get(html);
  let rebuilt = false;
  for (const doc of docs.values()) {
    const folder = doc.documentName === "Folder";
    const key = folder ? "folders" : "entries";
    const attr = folder ? "data-folder-id" : "data-entry-id";
    let row = index?.[key].get(doc.id);
    if (!row || !html.contains(row) || row.getAttribute(attr) !== doc.id) {
      // Some changes concern documents Foundry never rendered. Avoid one DOM search per missing ID.
      if (docs.size > 1) {
        if (!rebuilt) index = indexRows(html);
        rebuilt = true;
        row = index[key].get(doc.id);
      } else {
        row = html.querySelector(".directory-item[" + attr + '="' + CSS.escape(doc.id) + '"]');
        if (row) index?.[key].set(doc.id, row);
        else index?.[key].delete(doc.id);
      }
    }
    if (!row) continue;
    mark(row, doc);
    if (folder) {
      const collection = game.collections.get(type);
      for (const child of row.querySelectorAll(".directory-item[data-entry-id]")) {
        const entry = collection.get(child.dataset.entryId);
        if (entry) mark(child, entry);
      }
    }
  }
}

/** Apply the module's presentation rules to existing Foundry rows only. */
export class HiddenEntityLinks {
  /** Apply per-folder overrides to a world directory. */
  updateFolderHiddenEntityLinks(app, html) {
    const mark = rowRenderer(app.documentName);
    for (const row of html.querySelectorAll(".directory-item[data-folder-id]")) {
      const folder = game.folders.get(row.dataset.folderId);
      if (folder && folder.type === app.documentName) (mark ?? clearRow)(row, folder);
    }
  }

  /** Refresh a single row without rebuilding the sidebar. */
  updateHiddenEntityLinks(doc, html) {
    if (!directories[doc.documentName] || doc.pack) return;
    updateDirectoryRows(doc.documentName, html, new Map([[doc.id, doc]]));
  }

  /** Index rows while applying the current rules to a newly rendered world directory. */
  directoryRenderedHiddenEntityLinks(app, html) {
    const type = app.documentName;
    if (!directories[type] || app.collection !== game.collections.get(type)) return;
    const mark = rowRenderer(type);
    if (!mark) {
      if (!indexes.delete(html)) return;
      for (const row of html.querySelectorAll(".directory-item." + hidden + ", .directory-item." + marker))
        clearRow(row);
      return;
    }
    indexRows(html, (row, id, folder) => {
      const doc = folder ? game.folders.get(id) : app.collection.get(id);
      if (doc && (!folder || doc.type === type)) mark(row, doc);
    });
  }

  /** Update rendered content without editing rich text or saving any document. */
  hideRenderedHiddenEntityLinks(_sheet, html) {
    renderLinks(html);
  }
}

/** Filter the scene list without ever editing navigation or ownership on the Scene document. */
export function renderNavigation(_app, html, changes) {
  const rule = navigationRule(game.user);
  const enabled = setting("hide-scenes");
  const filter = setting("level-permission-scenes-nav-name");
  for (const row of html.querySelectorAll("[data-scene-id]")) {
    if (changes && !changes.has(row.dataset.sceneId)) continue;
    const scene = game.scenes.get(row.dataset.sceneId);
    if (!scene) continue;
    row.classList.toggle(hidden, hideNavigation(scene, game.user, rule));
    if (row.dataset.action !== "viewScene") continue;
    const label = row.querySelector(".ellipsis");
    const realName = enabled && (game.user.isGM || (filter && !matchesFilter(scene, game.user, filter)));
    if (!label) continue;
    if (realName) {
      label.dataset.helOriginalName ??= label.textContent;
      if (label.textContent !== scene.name) label.textContent = scene.name;
    } else if (label.dataset.helOriginalName !== undefined) {
      label.textContent = label.dataset.helOriginalName;
      delete label.dataset.helOriginalName;
    }
  }
}

/** Limit the character picker to eligible actors without clearing an existing character. */
export function renderUserConfig(app, html) {
  const folder = setting("specificFolderActorsOnPlayerList");
  const filter = ruleContext("Actor");
  if (filter === null && (!folder || folder === "0")) return;
  for (const option of html.querySelectorAll('select[name="character"] option[value]')) {
    const actor = game.actors.get(option.value);
    if (!actor || option.selected) continue;
    if (hiddenInPath(actor, app.document, filter) || (folder && folder !== "0" && actor.folder?.id !== folder)) {
      option.remove();
    }
  }
}

/** Apply tab preferences only to the sidebar, preserving the underlying documents and other applications. */
export function renderSidebar(app, html) {
  const gm = game.user.isGM;
  for (const tab of sidebarTabs) {
    const hide = setting("hide" + tab);
    const button = html.querySelector('#sidebar-tabs [data-tab="' + tab + '"]');
    button?.closest("li")?.classList.toggle(hidden, !gm && hide);
    button?.classList.toggle(MODULE_ID + "-tab", gm && hide);
    html.querySelector('.sidebar-tab[data-tab="' + tab + '"]')?.classList.toggle(hidden, !gm && hide);
  }
  if (gm) return;
  const buttons = [...html.querySelectorAll("#sidebar-tabs button[data-tab]")];
  const active = buttons.find((button) => button.dataset.tab === app.tabGroups.primary);
  if (active?.closest("." + hidden)) {
    const fallback = buttons.find((button) => !button.closest("." + hidden));
    if (fallback) app.changeTab(fallback.dataset.tab, "primary");
  }
}

/** Hide track details while preserving global volume controls. */
export function renderPlaylist(_app, html) {
  html.classList.toggle(MODULE_ID + "-soundtracks", !game.user.isGM && setting("hide-soundtracks"));
}
