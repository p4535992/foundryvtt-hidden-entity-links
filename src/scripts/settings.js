import { MODULE_ID } from "./constants.js";
import Logger from "./logger.js";

/** Register visibility settings and the reset dialog with Foundry. */
export const registerSettings = function () {
  game.settings.registerMenu(MODULE_ID, "resetAllSettings", {
    name: `${MODULE_ID}.setting.reset.name`,
    hint: `${MODULE_ID}.setting.reset.hint`,
    icon: "fas fa-coins",
    type: ResetSettingsDialog,
    restricted: true,
  });

  game.settings.register(MODULE_ID, "specificFolderActorsOnPlayerList", {
    name: `${MODULE_ID}.setting.specificFolderActorsOnPlayerList.name`,
    hint: `${MODULE_ID}.setting.specificFolderActorsOnPlayerList.hint`,
    scope: "world",
    type: String,
    choices: () => {
      const folders = game.actors.directory.folders.sort((a, b) => a.name.localeCompare(b.name));
      const arrObj = {};
      arrObj[""] = "Select a actor folder";
      Object.entries(folders).reduce((folder, [, v]) => {
        folder[v.id] = v.name;
        arrObj[v.id] = v.name;
        return folder;
      }, {});
      return arrObj;
    },
    default: 0,
    config: true,
    // onChange: (s) => {},
    requiresReload: true,
  });

  // =====================================================================
  game.settings.register(MODULE_ID, "hide-actors", {
    name: `${MODULE_ID}.setting.hide-actors.name`,
    hint: `${MODULE_ID}.setting.hide-actors.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "level-permission-actors", {
    name: `${MODULE_ID}.setting.level-permission-actors.name`,
    hint: `${MODULE_ID}.setting.level-permission-actors.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "hide-items", {
    name: `${MODULE_ID}.setting.hide-items.name`,
    hint: `${MODULE_ID}.setting.hide-items.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "level-permission-items", {
    name: `${MODULE_ID}.setting.level-permission-items.name`,
    hint: `${MODULE_ID}.setting.level-permission-items.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "hide-journals", {
    name: `${MODULE_ID}.setting.hide-journals.name`,
    hint: `${MODULE_ID}.setting.hide-journals.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "level-permission-journals", {
    name: `${MODULE_ID}.setting.level-permission-journals.name`,
    hint: `${MODULE_ID}.setting.level-permission-journals.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "hide-rolltables", {
    name: `${MODULE_ID}.setting.hide-rolltables.name`,
    hint: `${MODULE_ID}.setting.hide-rolltables.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "level-permission-rolltables", {
    name: `${MODULE_ID}.setting.level-permission-rolltables.name`,
    hint: `${MODULE_ID}.setting.level-permission-rolltables.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "hide-cards", {
    name: `${MODULE_ID}.setting.hide-cards.name`,
    hint: `${MODULE_ID}.setting.hide-cards.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "level-permission-cards", {
    name: `${MODULE_ID}.setting.level-permission-cards.name`,
    hint: `${MODULE_ID}.setting.level-permission-cards.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "hide-scenes", {
    name: `${MODULE_ID}.setting.hide-scenes.name`,
    hint: `${MODULE_ID}.setting.hide-scenes.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hide-scenes-nav", {
    name: `${MODULE_ID}.setting.hide-scenes-nav.name`,
    hint: `${MODULE_ID}.setting.hide-scenes-nav.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  // game.settings.register(MODULE_ID, 'level-permission-scenes', {
  //   name: `${MODULE_ID}.setting.level-permission-scenes.name`,
  //   hint: `${MODULE_ID}.setting.level-permission-scenes.hint`,
  //   scope: 'world',
  //   config: true,
  //   default: 0,
  //   type: Number,
  //   choices: {
  //  0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
  //  1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
  //  2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
  //  3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
  //  4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
  //  5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
  //  6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
  //   },
  // });
  game.settings.register(MODULE_ID, "level-permission-scenes-nav", {
    name: `${MODULE_ID}.setting.level-permission-scenes-nav.name`,
    hint: `${MODULE_ID}.setting.level-permission-scenes-nav.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "level-permission-scenes-nav-name", {
    name: `${MODULE_ID}.setting.level-permission-scenes-nav-name.name`,
    hint: `${MODULE_ID}.setting.level-permission-scenes-nav-name.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
      5: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlylimited`),
      6: game.i18n.localize(`${MODULE_ID}.setting.level-permission.onlyobserver`),
    },
  });
  game.settings.register(MODULE_ID, "no-background-only-symbol", {
    name: `${MODULE_ID}.setting.no-background-only-symbol.name`,
    hint: `${MODULE_ID}.setting.no-background-only-symbol.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "disguise-unreachable-links", {
    name: `${MODULE_ID}.setting.disguise-unreachable-links.name`,
    hint: `${MODULE_ID}.setting.disguise-unreachable-links.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
  });
  game.settings.register(MODULE_ID, "level-permission-disguise-unreachable-links", {
    name: `${MODULE_ID}.setting.level-permission-disguise-unreachable-links.name`,
    hint: `${MODULE_ID}.setting.level-permission-disguise-unreachable-links.hint`,
    scope: "world",
    config: true,
    default: 0,
    type: Number,
    choices: {
      0: game.i18n.localize(`${MODULE_ID}.setting.level-permission.empty`),
      1: game.i18n.localize(`${MODULE_ID}.setting.level-permission.none`),
      2: game.i18n.localize(`${MODULE_ID}.setting.level-permission.limited`),
      3: game.i18n.localize(`${MODULE_ID}.setting.level-permission.observer`),
      4: game.i18n.localize(`${MODULE_ID}.setting.level-permission.owner`),
    },
  });
  game.settings.register(MODULE_ID, "add-css-unhideshow", {
    name: `${MODULE_ID}.setting.add-css-unhideshow.name`,
    hint: `${MODULE_ID}.setting.add-css-unhideshow.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "disable-voices", {
    name: `${MODULE_ID}.setting.disable-voices.name`,
    hint: `${MODULE_ID}.setting.disable-voices.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hide-soundtracks", {
    name: `${MODULE_ID}.setting.hide-soundtracks.name`,
    hint: `${MODULE_ID}.setting.hide-soundtracks.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  // ========================================================================
  game.settings.register(MODULE_ID, "hidechat", {
    name: `${MODULE_ID}.setting.hidechat.name`,
    hint: `${MODULE_ID}.setting.hidechat.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidecombat", {
    name: `${MODULE_ID}.setting.hidecombat.name`,
    hint: `${MODULE_ID}.setting.hidecombat.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidescenes", {
    name: `${MODULE_ID}.setting.hidescenes.name`,
    hint: `${MODULE_ID}.setting.hidescenes.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hideactors", {
    name: `${MODULE_ID}.setting.hideactors.name`,
    hint: `${MODULE_ID}.setting.hideactors.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hideitems", {
    name: `${MODULE_ID}.setting.hideitems.name`,
    hint: `${MODULE_ID}.setting.hideitems.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidejournal", {
    name: `${MODULE_ID}.setting.hidejournal.name`,
    hint: `${MODULE_ID}.setting.hidejournal.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidetables", {
    name: `${MODULE_ID}.setting.hidetables.name`,
    hint: `${MODULE_ID}.setting.hidetables.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidecards", {
    name: `${MODULE_ID}.setting.hidecards.name`,
    hint: `${MODULE_ID}.setting.hidecards.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hideplaylists", {
    name: `${MODULE_ID}.setting.hideplaylists.name`,
    hint: `${MODULE_ID}.setting.hideplaylists.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidecompendium", {
    name: `${MODULE_ID}.setting.hidecompendium.name`,
    hint: `${MODULE_ID}.setting.hidecompendium.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, "hidesettings", {
    name: `${MODULE_ID}.setting.hidesettings.name`,
    hint: `${MODULE_ID}.setting.hidesettings.hint`,
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    // onChange: (_) => {
    //   window.location.reload();
    // },
    requiresReload: true,
  });
  // ========================================================================
  game.settings.register(MODULE_ID, "debug", {
    name: `${MODULE_ID}.setting.debug.name`,
    hint: `${MODULE_ID}.setting.debug.hint`,
    scope: "client",
    config: true,
    default: false,
    type: Boolean,
  });
};

class ResetSettingsDialog extends FormApplication {
  constructor(...args) {
    //@ts-ignore
    super(...args);
    //@ts-ignore
    return new Dialog({
      title: game.i18n.localize(`${MODULE_ID}.dialogs.resetsettings.title`),
      content:
        '<p style="margin-bottom:1rem;">' + game.i18n.localize(`${MODULE_ID}.dialogs.resetsettings.content`) + "</p>",
      buttons: {
        confirm: {
          icon: '<i class="fas fa-check"></i>',
          label: game.i18n.localize(`${MODULE_ID}.dialogs.resetsettings.confirm`),
          callback: async () => {
            const worldSettings = game.settings.storage
              ?.get("world")
              ?.filter((setting) => setting.key.startsWith(`${MODULE_ID}.`));
            for (let setting of worldSettings) {
              Logger.log(`Reset setting '${setting.key}'`);
              await setting.delete();
            }
            //window.location.reload();
          },
        },
        cancel: {
          icon: '<i class="fas fa-times"></i>',
          label: game.i18n.localize(`${MODULE_ID}.dialogs.resetsettings.cancel`),
        },
      },
      default: "cancel",
    });
  }

  async _updateObject() {
    // do nothing
  }
}
