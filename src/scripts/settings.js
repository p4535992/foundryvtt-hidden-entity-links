import { MODULE_ID } from "./constants.js";
import { registerPanel } from "./panel.js";
import { directories, sidebarTabs } from "./hidden-entity-link-models.js";

function actorFolders() {
  const choices = { "": game.i18n.localize(MODULE_ID + ".setting.allActorFolders") };
  for (const folder of game.folders?.contents ?? []) {
    if (folder.type === "Actor") choices[folder.id] = folder.name;
  }
  return choices;
}

/** Reuse the existing world keys so upgraded worlds keep their visibility rules. */
export function registerSettings(refresh) {
  registerPanel();
  const names = ["empty", "none", "limited", "observer", "owner", "onlylimited", "onlyobserver"];
  const choices = Object.fromEntries(
    names.map((name, index) => [index, MODULE_ID + ".setting.level-permission." + name]),
  );
  const register = (key, options = {}) =>
    game.settings.register(MODULE_ID, key, {
      name: MODULE_ID + ".setting." + key + ".name",
      hint: MODULE_ID + ".setting." + key + ".hint",
      scope: "world",
      config: true,
      type: Boolean,
      default: false,
      onChange: () => refresh(key),
      ...options,
    });
  const permission = { type: Number, choices, default: 0 };
  register("rules", { config: false, type: Object, default: {} });
  for (const group of Object.values(directories)) {
    register("hide-" + group, { config: false });
    if (group !== "scenes") register("level-permission-" + group, { ...permission, config: false });
  }
  register("hide-scenes-nav", { config: false });
  register("level-permission-scenes-nav", { ...permission, config: false });
  register("level-permission-scenes-nav-name", { ...permission, config: false });
  register("specificFolderActorsOnPlayerList", { type: String, choices: actorFolders, default: "" });
  register("no-background-only-symbol", { config: false });
  register("add-css-unhideshow", { config: false });
  register("disable-voices");
  register("replace-links", { config: false });
  register("disguise-unreachable-links", { config: false });
  register("level-permission-disguise-unreachable-links", {
    ...permission,
    config: false,
    choices: Object.fromEntries(Object.entries(choices).slice(0, 5)),
  });
  register("hide-soundtracks");
  register("interface-rules", { config: false, type: Object, default: {} });
  register("personal-controls", { scope: "client", config: false, type: Array, default: [] });
  register("hide-camera", { scope: "client", restricted: false });
  register("hidden-controls", { config: false, type: Array, default: [] });
  for (const tab of sidebarTabs) register("hide" + tab, { config: false });
  register("debug", { scope: "client" });

  const dialog = MODULE_ID + ".dialogs.resetsettings.";
  game.settings.registerMenu(MODULE_ID, "resetAllSettings", {
    name: MODULE_ID + ".setting.reset.name",
    label: MODULE_ID + ".setting.reset.label",
    hint: MODULE_ID + ".setting.reset.hint",
    icon: "fa-solid fa-arrow-rotate-left",
    restricted: true,
    type: class ResetSettingsDialog extends foundry.applications.api.DialogV2 {
      constructor() {
        super({
          window: { title: dialog + "title" },
          content: game.i18n.localize(dialog + "content"),
          modal: true,
          buttons: [
            { action: "cancel", label: dialog + "cancel", default: true },
            { action: "reset", label: dialog + "confirm", callback: resetWorldSettings },
          ],
        });
      }
    },
  });
}

async function resetWorldSettings() {
  if (!game.user.isGM) return;
  for (const { namespace, key, scope, default: initial } of game.settings.settings.values()) {
    if (namespace !== MODULE_ID || scope !== "world" || game.settings.get(MODULE_ID, key) === initial) continue;
    await game.settings.set(MODULE_ID, key, initial);
  }
  await game.settings.sheet.render({ force: false });
}
