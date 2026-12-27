import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { runBuild } from "../build/build.js";
import {
  explainVisibility,
  hideNavigation,
  markerKind,
  navigationRule,
  navigationSummary,
  ruleContext,
} from "../src/scripts/visibility.js";
import { modeFor } from "../src/scripts/links.js";
import { MODULE_ID } from "../src/scripts/constants.js";
import { HiddenEntityLinkPermissions } from "../src/scripts/hidden-entity-link-models.js";

test("the production bundle registers the Foundry 14 visibility rules and native GM commands", async (t) => {
  const outRoot = await fs.mkdtemp(path.join(os.tmpdir(), "hidden-entity-links-"));
  t.after(() => fs.rm(outRoot, { recursive: true, force: true }));
  await runBuild({ outRoot });
  const dir = path.join(outRoot, MODULE_ID);
  const manifest = JSON.parse(await fs.readFile(path.join(dir, "module.json"), "utf8"));
  assert.deepEqual(manifest.relationships.requires, []);
  assert.equal(manifest.socket, false);
  assert.deepEqual(manifest.compatibility, { minimum: "14", verified: "14", maximum: "14" });
  const translations = JSON.parse(await fs.readFile(path.join(dir, manifest.languages[0].path), "utf8"));
  const italian = JSON.parse(
    await fs.readFile(path.join(dir, manifest.languages.find((lang) => lang.lang === "it").path), "utf8"),
  );
  for (const key of Object.keys(translations[MODULE_ID].panel))
    assert.equal(typeof italian[MODULE_ID].panel[key], "string", key);
  function localize(key) {
    const value = key.split(".").reduce((object, part) => object?.[part], translations);
    assert.equal(typeof value, "string", "Missing translation for " + key);
    return value;
  }

  const hooks = new Map();
  const settings = new Map();
  const onChange = new Map();
  const registered = new Map();
  const frames = [];
  const entry = {};
  const player = { id: "player", isGM: false };
  const gm = { id: "gm", isGM: true };
  const levels = { NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 };
  class Actor {
    documentName = "Actor";
    uuid = "Actor.merchant";
    flags = { [MODULE_ID]: {} };
    ownership = levels.LIMITED;
    getFlag(id, key) {
      return this.flags[id][key];
    }
    setFlag(id, key, value) {
      this.flags[id][key] = value;
    }
    unsetFlag(id, key) {
      delete this.flags[id][key];
    }
    testUserPermission(user, level, { exact } = {}) {
      assert.equal(user, player);
      return exact ? this.ownership === level : this.ownership >= level;
    }
  }
  const actor = new Actor();
  const game = {
    user: gm,
    users: new Map([
      [player.id, player],
      [gm.id, gm],
    ]),
    collections: new Map([["Actor", new Map([["merchant", actor]])]]),
    modules: new Map([[MODULE_ID, entry]]),
    i18n: { localize },
    settings: {
      registerMenu() {},
      register(id, key, options) {
        assert.equal(id, MODULE_ID);
        localize(options.name);
        localize(options.hint);
        settings.set(key, options.default);
        registered.set(key, options);
        onChange.set(key, options.onChange);
      },
      get(id, key) {
        assert.equal(id, MODULE_ID);
        assert.ok(settings.has(key), key);
        return settings.get(key);
      },
    },
  };
  const globals = {
    game,
    ui: {},
    requestAnimationFrame: (callback) => frames.push(callback),
    Hooks: { once: (key, fn) => hooks.set(key, fn), on: (key, fn) => hooks.set(key, fn) },
    CONST: { DOCUMENT_OWNERSHIP_LEVELS: levels },
    foundry: {
      applications: { api: { ApplicationV2: class {}, DialogV2: class {} } },
      utils: {
        fromUuidSync: (uuid) => {
          if (uuid === "bad") throw Error("malformed UUID");
          if (uuid === actor.uuid) return actor;
        },
      },
    },
  };
  Object.assign(globalThis, globals);
  t.after(() => {
    for (const key of Object.keys(globals)) delete globalThis[key];
  });

  await import(pathToFileURL(path.join(dir, manifest.esmodules[0])).href);
  hooks.get("init")();
  hooks.get("ready")();
  await t.test("the editor reuses the saved world options without duplicate settings controls", () => {
    for (const key of [
      "replace-links",
      "disguise-unreachable-links",
      "level-permission-disguise-unreachable-links",
      "no-background-only-symbol",
      "add-css-unhideshow",
      "level-permission-scenes-nav",
      "level-permission-scenes-nav-name",
    ]) {
      const option = registered.get(key);
      assert.equal(option.scope, "world", key);
      assert.equal(option.config, false, key);
      assert.equal(option.default, key.startsWith("level-permission-") ? 0 : false, key);
    }
  });
  const menu = [];
  const app = { documentName: "Actor", collection: game.collections.get("Actor") };
  hooks.get("getActorContextOptions")(app, menu);
  const row = { closest: () => ({ dataset: { entryId: "merchant" } }) };
  assert.equal(menu.length, 4);
  assert.deepEqual(
    menu.filter((option) => option.visible(row)).map((option) => localize(option.label)),
    ["Visibility and links"],
  );
  settings.set("hide-actors", true);
  const checked = () => entry.api.isHidden(actor.uuid, player.id);

  for (const [rule, expected] of Object.entries({
    EMPTY: [],
    NONE: [0],
    LIMITED: [0, 1],
    OBSERVER: [0, 1, 2],
    OWNER: [0, 1, 2, 3],
    ONLY_LIMITED: [1],
    ONLY_OBSERVER: [2],
  })) {
    settings.set("level-permission-actors", HiddenEntityLinkPermissions[rule]);
    for (const level of Object.values(levels)) {
      actor.ownership = level;
      assert.equal(checked(), expected.includes(level), rule + " for ownership " + level);
    }
  }

  actor.ownership = levels.LIMITED;
  settings.set("level-permission-actors", HiddenEntityLinkPermissions.LIMITED);
  const select = async (label) => {
    const action = menu.find((option) => localize(option.label) === label);
    assert.ok(action.visible(row));
    await action.onClick({}, row);
    assert.equal(action.visible(row), false);
  };
  await select("Show entity");
  assert.equal(checked(), false);
  await select("Clear visibility override");
  assert.equal(checked(), true);
  settings.set("level-permission-actors", HiddenEntityLinkPermissions.EMPTY);
  await select("Hide entity");
  assert.equal(checked(), true);
  assert.equal(entry.api.isHidden(actor.uuid, gm.id), false);
  assert.equal(entry.api.isHidden(actor.uuid, gm.id, true), true);
  assert.equal(entry.api.isHidden("bad", player.id), false);
  assert.equal(entry.api.isHidden(actor.uuid, "unknown"), false);
  settings.set("hide-actors", false);
  assert.equal(checked(), false);
  settings.set("hide-actors", true);
  actor.pack = "world.examples";
  assert.equal(checked(), false);
  game.user = player;
  assert.ok(menu.every((option) => !option.visible(row)));
  const playerMenu = [];
  hooks.get("getActorContextOptions")(app, playerMenu);
  assert.equal(playerMenu.length, 0);

  await t.test("one frame updates only the changed rows in the directory and its popout", () => {
    game.ready = true;
    const actors = app.collection;
    const docs = ["one", "two", "untouched"].map((id) => Object.assign(new Actor(), { id }));
    for (const doc of docs) actors.set(doc.id, doc);
    const makeDirectory = () => {
      const rows = docs.map((doc) => ({
        getAttribute: () => doc.id,
        dataset: {},
        classList: { toggle: t.mock.fn(), remove: t.mock.fn() },
      }));
      const element = { querySelectorAll: t.mock.fn(() => rows), contains: (row) => rows.includes(row) };
      const directory = { ...app, element, rendered: true, tabName: "actors" };
      hooks.get("renderDocumentDirectory")(directory, element);
      return { directory, rows };
    };
    const main = makeDirectory();
    const popout = makeDirectory();
    actors.directory = main.directory;
    globals.ui.sidebar = { popouts: { actors: popout.directory } };
    const notify = hooks.get("updateActor");
    docs[0].setFlag(MODULE_ID, "hidden", true);
    notify(docs[0], { flags: { [MODULE_ID]: { hidden: true } } });
    notify(docs[0], { ownership: { default: 1 } });
    notify(docs[1], { ownership: { default: 2 } });
    assert.equal(frames.length, 1);
    frames.shift()();
    for (const { directory, rows } of [main, popout]) {
      assert.equal(directory.element.querySelectorAll.mock.callCount(), 1);
      assert.deepEqual(
        rows.map((row) => row.classList.toggle.mock.callCount()),
        [2, 2, 1],
      );
      assert.equal(rows[0].classList.toggle.mock.calls.at(-1).arguments[1], true);
    }

    onChange.get("debug")();
    onChange.get("hide-soundtracks")();
    onChange.get("hideactors")();
    assert.equal(frames.length, 0);
    assert.equal(main.directory.element.querySelectorAll.mock.callCount(), 1);

    // Foundry may replace a row or omit documents that this user cannot see.
    const original = main.rows[0];
    const replacement = { ...original, classList: { toggle: t.mock.fn(), remove: t.mock.fn() } };
    main.rows[0] = replacement;
    notify(docs[0], { ownership: { default: 1 } });
    for (const id of ["absent1", "absent2"]) {
      notify(Object.assign(new Actor(), { id }), { ownership: { default: 1 } });
    }
    frames.shift()();
    assert.equal(main.directory.element.querySelectorAll.mock.callCount(), 2);
    assert.equal(original.classList.toggle.mock.callCount(), 2);
    assert.equal(replacement.classList.toggle.mock.callCount(), 1);
    assert.equal(main.rows[2].classList.toggle.mock.callCount(), 1);

    notify(docs[1], { ownership: { default: 1 } });
    settings.set("hide-actors", false);
    onChange.get("hide-actors")();
    assert.equal(frames.length, 1);
    frames.shift()();
    assert.equal(main.rows[0].classList.remove.mock.callCount(), 1);
    notify(docs[0], { ownership: { default: 2 } });
    assert.equal(frames.length, 0);
  });

  await t.test("the default guard leaves sheet markup alone and checks rules at activation", (t) => {
    const listeners = new Map(),
      wrappers = new Map();
    globalThis.document = {
      addEventListener: (key, fn, capture) => {
        assert.equal(capture, true);
        listeners.set(key, fn);
      },
    };
    globalThis.CONFIG = {
      Actor: {
        documentClass: class {
          _onClickDocumentLink() {}
        },
      },
    };
    globalThis.libWrapper = {
      register(id, path, fn, type) {
        assert.equal(id, MODULE_ID);
        assert.equal(type, "MIXED");
        wrappers.set(path, fn);
      },
    };
    game.modules.set("lib-wrapper", { active: true });
    t.after(() => {
      game.modules.delete("lib-wrapper");
      delete globalThis.document;
      delete globalThis.CONFIG;
      delete globalThis.libWrapper;
      settings.set("hide-actors", false);
      actor.unsetFlag(MODULE_ID, "link");
    });
    settings.set("hide-actors", true);
    delete actor.pack;
    actor.ownership = levels.OBSERVER;
    actor.setFlag(MODULE_ID, "link", "mask");
    assert.equal(settings.get("replace-links"), false);
    hooks.get("ready")();
    const sheet = { querySelectorAll: t.mock.fn() };
    hooks.get("renderJournalEntrySheet")({}, sheet);
    assert.equal(sheet.querySelectorAll.mock.callCount(), 0);
    const anchor = Object.freeze({ dataset: Object.freeze({ uuid: actor.uuid }) });
    const event = {
      target: { closest: () => anchor },
      preventDefault: t.mock.fn(),
      stopImmediatePropagation: t.mock.fn(),
    };
    for (const name of ["click", "auxclick", "dragstart", "contextmenu"]) listeners.get(name)(event);
    assert.equal(event.preventDefault.mock.callCount(), 4);
    assert.equal(event.stopImmediatePropagation.mock.callCount(), 4);
    const invoke = wrappers.get("CONFIG.Actor.documentClass.prototype._onClickDocumentLink");
    const open = t.mock.fn(() => "opened");
    assert.equal(invoke.call(actor, open, event), false);
    assert.equal(open.mock.callCount(), 0);
    actor.setFlag(MODULE_ID, "link", "allow");
    listeners.get("click")(event);
    assert.equal(event.preventDefault.mock.callCount(), 4);
    assert.equal(invoke.call(actor, open, event), "opened");
    assert.equal(open.mock.callCount(), 1);
    assert.equal(open.mock.calls[0].arguments[0], event);
  });
  await t.test("opt-in replacement resolves repeated links once per render and rechecks permissions", () => {
    settings.set("replace-links", true);
    settings.set("disguise-unreachable-links", true);
    const resolve = t.mock.method(globals.foundry.utils, "fromUuidSync");
    const link = {
      dataset: { uuid: actor.uuid },
      closest: () => null,
      textContent: "merchant",
      ownerDocument: { createElement: () => ({}) },
      replaceWith: t.mock.fn(),
    };
    const sheet = { querySelectorAll: () => [link, link] };
    const render = hooks.get("renderJournalEntrySheet");
    delete actor.pack;
    actor.unsetFlag(MODULE_ID, "hidden");
    actor.ownership = levels.OBSERVER;
    render({}, sheet);
    assert.equal(resolve.mock.callCount(), 1);
    assert.equal(link.replaceWith.mock.callCount(), 0);
    actor.ownership = levels.NONE;
    render({}, sheet);
    assert.equal(resolve.mock.callCount(), 2);
    assert.equal(link.replaceWith.mock.callCount(), 2);
  });
  await t.test("draft and inherited GM markers distinguish a masked link from a usable link", () => {
    settings.set("hide-actors", true);
    const folder = Object.assign(new Actor(), { documentName: "Folder", uuid: "Folder.harbour", type: "Actor" });
    const doc = Object.assign(new Actor(), { folder });
    const marker = () => markerKind(doc, ruleContext("Actor"));
    assert.equal(marker(), null);
    settings.set("level-permission-actors", HiddenEntityLinkPermissions.ONLY_OBSERVER);
    assert.equal(marker(), null);
    folder.setFlag(MODULE_ID, "rules", { list: "hide", link: "auto" });
    assert.equal(marker(), "secret");
    const draft = { type: "Actor", scope: doc, rule: { link: "allow" }, enabled: true, filter: 0 };
    assert.equal(markerKind(doc, ruleContext("Actor", draft)), "merchant");
    assert.equal(marker(), "secret");
    doc.setFlag(MODULE_ID, "link", "allow");
    assert.equal(marker(), "merchant");
    doc.setFlag(MODULE_ID, "hidden", false);
    assert.equal(marker(), "show");
    folder.setFlag(MODULE_ID, "hidden", true);
    assert.equal(marker(), "merchant");
    doc.setFlag(MODULE_ID, "link", "text");
    assert.equal(marker(), "text");
    settings.set("hide-actors", false);
    assert.equal(marker(), null);
  });
  await t.test("folder defaults, independent link choices and hidden paths preserve ownership", () => {
    settings.set("hide-actors", true);
    settings.set("level-permission-actors", 0);
    settings.set("rules", { world: { link: "auto" }, Actor: { list: "show" } });
    actor.ownership = levels.OBSERVER;
    const parent = Object.assign(new Actor(), { documentName: "Folder", uuid: "Folder.parent", type: "Actor" });
    const child = Object.assign(new Actor(), {
      documentName: "Folder",
      uuid: "Folder.child",
      type: "Actor",
      folder: parent,
    });
    const view = () => entry.api.explainVisibility(actor.uuid, player.id);
    actor.folder = child;
    parent.setFlag(MODULE_ID, "rules", { list: "hide", deep: false });
    assert.equal(view().link, "allow");
    parent.setFlag(MODULE_ID, "rules", { list: "hide", deep: true });
    assert.equal(view().listSource, parent.uuid);
    assert.equal(view().link, "mask");
    child.setFlag(MODULE_ID, "rules", { link: "text" });
    assert.equal(view().link, "text");
    assert.equal(view().linkSource, child.uuid);
    actor.setFlag(MODULE_ID, "link", "allow");
    assert.equal(view().directoryHidden, true);
    assert.equal(view().link, "allow");
    actor.setFlag(MODULE_ID, "hidden", false);
    assert.equal(view().directoryHidden, false);
    parent.setFlag(MODULE_ID, "hidden", true);
    assert.equal(view().blockedBy, parent.uuid);
    assert.equal(view().hidden, false);
    assert.equal(view().directoryHidden, true);
    actor.unsetFlag(MODULE_ID, "link");
    child.unsetFlag(MODULE_ID, "rules");
    assert.equal(view().link, "mask");
    assert.equal(entry.api.explainVisibility(actor.uuid, gm.id).link, "allow");
    assert.equal(actor.ownership, levels.OBSERVER);
    delete actor.folder;
    assert.equal(view().link, "allow");
    settings.set("hideactors", true);
    assert.equal(view().directoryHidden, true);
    assert.equal(view().link, "allow");
    settings.set("hideactors", false);
    settings.set("rules", {});
    actor.unsetFlag(MODULE_ID, "hidden");
    settings.set("hide-actors", false);
  });
});

test("player rules check page permissions and unsaved overrides without switching the GM or saving", (t) => {
  const gm = { isGM: true };
  const player = { isGM: false };
  const settings = {
    "hide-journals": true,
    rules: {},
    "disguise-unreachable-links": true,
    "level-permission-disguise-unreachable-links": 2,
  };
  const journal = { documentName: "JournalEntry", uuid: "JournalEntry.source", getFlag: () => undefined };
  const page = { parent: journal, testUserPermission: (user) => user === player };
  const pack = { visible: false };
  globalThis.game = { user: gm, settings: { get: (_, key) => settings[key] }, packs: new Map([["test.pack", pack]]) };
  t.after(() => {
    delete globalThis.game;
  });
  const draft = { type: "JournalEntry", scope: journal, enabled: true, rule: { link: "mask" } };
  assert.equal(explainVisibility(page, player, ruleContext("JournalEntry", draft)).link, "mask");
  assert.equal(explainVisibility(page, player).link, "allow");
  assert.equal(explainVisibility(page, { isGM: false }).link, "text");
  assert.equal(modeFor({ dataset: { pack: "test.pack" } }, new Map()), "text");
  assert.equal(globalThis.game.user, gm);
  assert.deepEqual(settings.rules, {});
});

test("draft link thresholds work for managed and unmanaged journals without changing native access", (t) => {
  const settings = { rules: {}, "hide-journals": true, "replace-links": false, "disguise-unreachable-links": false };
  globalThis.game = { settings: { get: (_, key) => settings[key] } };
  t.after(() => {
    delete globalThis.game;
  });
  const player = { isGM: false };
  const journal = Object.freeze({
    documentName: "JournalEntry",
    getFlag: () => undefined,
    testUserPermission: (user, level) => user === player && level <= 2,
  });
  const options = {
    "replace-links": true,
    "disguise-unreachable-links": true,
    "level-permission-disguise-unreachable-links": 4,
  };
  const draft = { scope: "world", rule: {}, options };
  const context = ruleContext("JournalEntry", draft);
  assert.equal(context.replaceLinks, true);
  assert.equal(explainVisibility(journal, player, context).link, "text");
  assert.equal(explainVisibility(journal, player, null, options).link, "text");
  assert.equal(explainVisibility(journal, player).link, "allow");
  assert.equal(ruleContext("JournalEntry").replaceLinks, false);
  options["level-permission-disguise-unreachable-links"] = 3;
  assert.equal(explainVisibility(journal, player, context).link, "allow");
  assert.equal(journal.testUserPermission(player, 2), true);
});

test("scene navigation respects its own switches and leaves scene data untouched", (t) => {
  const values = new Map([
    ["hide-scenes", true],
    ["hide-scenes-nav", false],
    ["level-permission-scenes-nav", HiddenEntityLinkPermissions.OWNER],
  ]);
  globalThis.game = { settings: { get: (_namespace, key) => values.get(key) } };
  globalThis.CONST = { DOCUMENT_OWNERSHIP_LEVELS: { NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 } };
  t.after(() => {
    delete globalThis.game;
    delete globalThis.CONST;
  });
  const player = { isGM: false };
  const gm = { isGM: true };
  let flag = false;
  const scene = Object.freeze({
    navigation: true,
    ownership: Object.freeze({ default: 2 }),
    getFlag: (namespace, key) => {
      assert.equal(namespace, MODULE_ID);
      assert.equal(key, "hidden");
      return flag;
    },
  });
  assert.equal(hideNavigation(scene, player), true);
  values.set("hide-scenes-nav", true);
  assert.equal(hideNavigation(scene, player), false);
  flag = undefined;
  assert.equal(hideNavigation(scene, player), true);
  values.set("level-permission-scenes-nav", HiddenEntityLinkPermissions.EMPTY);
  assert.equal(hideNavigation(scene, player), false);
  flag = true;
  assert.equal(hideNavigation(scene, player), true);
  assert.equal(hideNavigation(scene, gm), false);
  const first = { id: "p1", name: "One", active: true };
  const second = { id: "p2", name: "Two", active: false };
  globalThis.game.user = gm;
  globalThis.game.users = { contents: [gm, first, second] };
  const entry = Object.freeze({
    ...scene,
    documentName: "Scene",
    id: "test",
    testUserPermission: (user, level) => (user === first ? 2 : 1) >= level,
  });
  const status = (doc = entry) => navigationSummary(navigationRule())(doc);
  assert.equal(status().stripe, "striped");
  assert.deepEqual(status().reasons.get("navRule"), ["One", "Two"]);
  flag = false;
  assert.equal(status().stripe, "shown");
  values.set("interface-rules", { p2: { hide: ["ui/navigation"] } });
  assert.equal(status().stripe, "mixed");
  assert.deepEqual(status().reasons.get("navBar"), ["Two"]);
  values.set("interface-rules", { p2: { hide: ["ui/navigation"], exempt: true } });
  assert.equal(status().stripe, "shown");
  flag = undefined;
  values.set("level-permission-scenes-nav", HiddenEntityLinkPermissions.ONLY_OBSERVER);
  assert.equal(status().stripe, "mixed");
  assert.deepEqual(status().reasons.get("navFilter"), ["One"]);
  values.set("level-permission-scenes-nav", HiddenEntityLinkPermissions.EMPTY);
  assert.equal(status().stripe, "");
  const restricted = { ...entry, testUserPermission: (u) => u === second };
  assert.deepEqual(status(restricted).reasons.get("navAccess"), ["One"]);
  assert.equal(status({ ...restricted, active: true }).stripe, "");
  first.viewedScene = entry.id;
  assert.equal(status(restricted).stripe, "");
  assert.equal(status({ ...entry, navigation: false }).stripe, "mixed");
  values.set("rules", { Scene: { list: "hide", link: "allow" } });
  assert.equal(status().stripe, "striped");
  assert.equal(explainVisibility(entry, first).link, "allow");
  values.set("hide-scenes-nav", false);
  assert.equal(status().stripe, "");
  assert.equal(hideNavigation(entry, first), false);
  assert.equal(explainVisibility(entry, first).hidden, true);
  values.set("hide-scenes", false);
  assert.equal(hideNavigation(scene, player), false);
});
