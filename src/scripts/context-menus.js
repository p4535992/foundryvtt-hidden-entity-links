import { MODULE_ID } from "./constants.js";
import { directories } from "./hidden-entity-link-models.js";
import { openPanel } from "./panel.js";
import { setting } from "./visibility.js";

const actions = [
  { key: "hide", value: true, icon: "fa-regular fa-lightbulb" },
  { key: "show", value: false, icon: "fa-solid fa-lightbulb" },
  { key: "unhide", value: null, icon: "fa-solid fa-eye-slash" },
];

function getTarget(app, element, folder, panel = false) {
  if (!game.user.isGM || setting("disable-voices")) return;
  const group = directories[app.documentName];
  if (!group || (!panel && !setting("hide-" + group)) || app.collection !== game.collections.get(app.documentName))
    return;
  const row = element.closest(".directory-item");
  if (folder) {
    const target = game.folders.get(row?.dataset.folderId);
    if (target?.type === app.documentName && !target.pack) return target;
    return;
  }
  return app.collection.get(row?.dataset.entryId);
}

async function changeOverride(target, value, bulk) {
  if (bulk) {
    const field = "flags." + MODULE_ID + ".hidden";
    const updates = target.contents
      .filter((doc) => (doc.getFlag(MODULE_ID, "hidden") ?? null) !== value)
      .map((doc) => ({ _id: doc.id, [field]: value ?? new foundry.data.operators.ForcedDeletion() }));
    if (updates.length) await game.collections.get(target.type).documentClass.updateDocuments(updates);
  } else if (value === null) {
    await target.unsetFlag(MODULE_ID, "hidden");
  } else {
    await target.setFlag(MODULE_ID, "hidden", value);
  }
}

function addActions(app, options, folder = false, bulk = false) {
  if (!game.user?.isGM || !directories[app.documentName] || app.collection !== game.collections.get(app.documentName))
    return;
  if (!bulk)
    options.push({
      label: MODULE_ID + ".panel.title",
      icon: "fa-solid fa-eye",
      visible: (element) => !!getTarget(app, element, folder, true),
      onClick: (_event, element) => {
        const target = getTarget(app, element, folder, true);
        if (target) openPanel(target);
      },
    });
  for (const { key, value, icon } of actions) {
    if (folder && !bulk && value === false) continue;
    const suffix = bulk ? "folder" : folder ? "folder-only" : "entity";
    options.push({
      label: MODULE_ID + ".label." + key + "-" + suffix,
      icon,
      visible: (element) => {
        const target = getTarget(app, element, folder);
        if (!target) return false;
        if (bulk) return target.contents.length > 0;
        return (target.getFlag(MODULE_ID, "hidden") ?? null) !== value;
      },
      onClick: async (_event, element) => {
        const target = getTarget(app, element, folder);
        if (target) await changeOverride(target, value, bulk);
      },
    });
  }
}

/** Extend the native world directory menus, leaving compendiums and scene navigation alone. */
export function registerContextMenus() {
  for (const type of Object.keys(directories)) {
    Hooks.on("get" + type + "ContextOptions", (app, options) => addActions(app, options));
  }
  Hooks.on("getFolderContextOptions", (app, options) => {
    addActions(app, options, true);
    addActions(app, options, true, true);
  });
}
