import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { runBuild } from "../build/build.js";
import { MODULE_ID } from "../src/scripts/constants.js";
import { HiddenEntityLinkPermissions } from "../src/scripts/hidden-entity-link-models.js";

test("the production bundle registers the Foundry 12 visibility API and refreshes actor directories", async (t) => {
  const outRoot = await fs.mkdtemp(path.join(os.tmpdir(), "hidden-entity-links-"));
  t.after(() => fs.rm(outRoot, { recursive: true, force: true }));
  await runBuild({ outRoot });
  const dir = path.join(outRoot, MODULE_ID);
  const manifest = JSON.parse(await fs.readFile(path.join(dir, "module.json"), "utf8"));
  assert.deepEqual(
    manifest.relationships.requires.map(({ id }) => id),
    ["lib-wrapper", "socketlib"],
  );
  const translations = JSON.parse(await fs.readFile(path.join(dir, manifest.languages[0].path), "utf8"));
  function localize(key) {
    const value = key.split(".").reduce((object, part) => object?.[part], translations);
    assert.equal(typeof value, "string", "Missing translation for " + key);
    return value;
  }

  const hooks = new Map();
  const wrappers = new Map();
  const handlers = new Map();
  const settings = new Map();
  const socket = { register: (name, action) => handlers.set(name, action), executeForEveryone: t.mock.fn() };
  const entry = {};
  const player = { id: "player", isGM: false };
  const gm = { id: "gm", isGM: true };
  const levels = { NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 };
  class Actor {
    static documentName = "Actor";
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
    actors: new Map([["merchant", actor]]),
    modules: new Map([
      [MODULE_ID, entry],
      ["socketlib", { active: true }],
      ["lib-wrapper", { active: true }],
    ]),
    i18n: { localize },
    settings: {
      registerMenu() {},
      register(id, key, options) {
        assert.equal(id, MODULE_ID);
        localize(options.name);
        localize(options.hint);
        settings.set(key, options.default);
      },
      get(id, key) {
        assert.equal(id, MODULE_ID);
        assert.ok(settings.has(key), key);
        return settings.get(key);
      },
    },
  };
  const globals = {
    Actor,
    game,
    FormApplication: class {},
    Hooks: { once: (key, fn) => hooks.set(key, fn), on: (key, fn) => hooks.set(key, fn) },
    CONST: { DOCUMENT_OWNERSHIP_LEVELS: levels },
    foundry: { utils: { hasProperty: (object, key) => key.split(".").reduce((o, k) => o?.[k], object) !== undefined } },
    fromUuidSync: (uuid) => (uuid === actor.uuid ? actor : undefined),
    socketlib: { registerModule: t.mock.fn(() => socket) },
    libWrapper: { register: (id, name, fn) => wrappers.set(name, fn) },
  };
  Object.assign(globalThis, globals);
  t.after(() => {
    for (const key of Object.keys(globals)) delete globalThis[key];
  });

  await import(pathToFileURL(path.join(dir, manifest.esmodules[0])).href);
  hooks.get("init")();
  hooks.get("socketlib.ready")();
  assert.equal(globals.socketlib.registerModule.mock.callCount(), 1);
  assert.equal(entry.socket, socket);
  assert.ok(handlers.has("renderSpecificSidebar"));
  settings.set("hide-actors", true);
  hooks.get("setup")();
  hooks.get("ready")();
  const menu = [];
  hooks.get("getActorDirectoryEntryContext")(null, menu);
  const row = { data: () => "merchant" };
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
  const visible = wrappers.get("Actor.prototype.visible");
  const select = async (label) => {
    const action = menu.find(({ name }) => name === label);
    assert.ok(action.condition(row));
    await action.callback(row);
  };
  await select("Show entity");
  assert.equal(checked(), false);
  await select("Unhide/Unshow entity");
  assert.equal(checked(), true);
  settings.set("level-permission-actors", HiddenEntityLinkPermissions.EMPTY);
  await select("Hide entity");
  assert.equal(checked(), true);
  assert.equal(entry.api.isHidden(actor.uuid, gm.id), false);
  assert.equal(entry.api.isHidden(actor.uuid, gm.id, true), true);
  assert.equal(visible.call(actor), true);
  game.user = player;
  assert.equal(visible.call(actor), false);
  assert.equal(socket.executeForEveryone.mock.callCount(), 3);
  assert.deepEqual(socket.executeForEveryone.mock.calls[0].arguments, ["renderSpecificSidebar", "Actor"]);
});
