import { controlStatus, tabHidden } from "../src/scripts/control-rules.js";
import { playerGroups, inspectControls, registerControlQuery } from "../src/scripts/control-catalog.js";
import assert from "node:assert/strict";
import { test } from "node:test";
import { hiddenControls, renderSceneControls, renderTabActions, saveControls } from "../src/scripts/controls.js";
import { controlEditor } from "../src/scripts/controls-panel.js";
import { explainVisibility } from "../src/scripts/visibility.js";

function fixture(t) {
  const values = new Map([
    ["hidden-controls", []],
    ["hideactors", true],
  ]);
  const writes = [];
  globalThis.game = {
    user: { isGM: true },
    i18n: { localize: (name) => name },
    settings: {
      get: (_, name) => values.get(name),
      set: (_, name, value) => {
        writes.push(name);
        values.set(name, value);
      },
    },
  };
  globalThis.ui = {};
  globalThis.foundry = { utils: { escapeHTML: (s) => s } };
  t.after(() => {
    delete globalThis.game;
    delete globalThis.ui;
    delete globalThis.foundry;
  });
  return { values, writes };
}

function button(dataset) {
  const classes = new Set();
  return {
    dataset,
    classes,
    closest: () => null,
    classList: { toggle: (key, flag) => (flag ? classes.add(key) : classes.delete(key)) },
  };
}
const hidden = "hidden-entity-links-hidden";
const marker = "hidden-entity-links-striped";

test("a sidebar switch has exactly two positions and never changes the three journal link decisions", async (t) => {
  const { values, writes } = fixture(t);
  const player = { id: "reader", name: "Reader", isGM: false };
  globalThis.game.users = { contents: [player] };
  values.set("hide-journals", true);
  let editor = controlEditor();
  editor.change({ side: "areas", group: "ui/sidebar" });
  const checkSwitch = (visible) => {
    const markup = editor.render("");
    assert.doesNotMatch(markup, /data-preset|data-field="link"/);
    assert.match(
      markup,
      new RegExp('data-hel-toggle="ui/sidebar"[^>]+role="switch"[^>]+aria-checked="' + visible + '"'),
    );
  };
  checkSwitch(true);
  for (const hide of [true, false]) {
    editor.change({ helToggle: "ui/sidebar" });
    checkSwitch(!hide);
    await editor.save();
    editor = controlEditor(editor);
    checkSwitch(!hide);
    for (const [hidden, link, blocked] of [
      [false, "allow", false],
      [true, "allow", false],
      [true, "mask", true],
    ]) {
      const doc = Object.freeze({
        documentName: "JournalEntry",
        flags: { "hidden-entity-links": { hidden, link } },
        getFlag(namespace, field) {
          return this.flags[namespace][field];
        },
        testUserPermission: () => true,
      });
      const decision = explainVisibility(doc, player);
      assert.equal(decision.tabHidden, hide);
      assert.equal(decision.directoryHidden, hide || hidden);
      assert.equal(decision.linkBlocked, blocked);
    }
  }
  assert.deepEqual(writes, ["hidden-controls", "hidden-controls"]);
});

test("sidebar drafts retain old tabs and concurrent edits and cannot be saved by players", async (t) => {
  const { values, writes } = fixture(t);
  const draft = controlEditor();
  assert.equal(draft.side, "right");
  assert.match(draft.render(""), /controls.tabs/);
  assert.equal(draft.change({ helToggle: "left/tokens/select" }), true);
  assert.equal(draft.change({ helToggle: "left/tokens/select" }), false);
  draft.change({ helToggle: "right/actors" });
  draft.change({ helToggle: "left/tokens/ruler" });
  assert.equal(writes.length, 0);
  values.set("hidden-controls", ["left/notes"]);
  await draft.save();
  assert.deepEqual([...hiddenControls()], ["left/notes", "left/tokens/ruler"]);
  assert.deepEqual(writes, ["hideactors", "hidden-controls"]);
  globalThis.game.user.isGM = false;
  await saveControls(hiddenControls(), new Set());
  assert.equal(writes.length, 2);
  globalThis.game.user.isGM = true;
  const second = controlEditor();
  second.change({ cmd: "clear" });
  await second.save();
  assert.equal(hiddenControls().size, 0);

  const legacy = "extra/left/ui-left-column-2/crlngn-scene-navigation-expand/";
  const expand = "ui/navigation/expand";
  values.set("hidden-controls", [legacy]);
  assert.equal(hiddenControls().has(expand), false);
  globalThis.game.modules = new Map([["crlngn-ui", { active: true }]]);
  globalThis.game.users = { contents: [{ id: "p", name: "Player" }] };
  values.set("interface-rules", { p: { show: [legacy] } });
  values.set("personal-controls", [legacy]);
  assert.deepEqual([...hiddenControls()], [expand]);
  assert.equal(controlStatus()(expand).hide, true);
  const edit = controlEditor();
  edit.change({ helToggle: "left/notes" });
  await edit.save();
  assert.deepEqual(values.get("hidden-controls"), [legacy, "left/notes"]);
  const remove = controlEditor();
  remove.change({ helToggle: expand });
  remove.change({ profile: "personal", helToggle: expand });
  remove.change({ profile: "p", helReset: expand });
  await remove.save();
  assert.deepEqual(values.get("hidden-controls"), ["left/notes"]);
  assert.deepEqual(values.get("personal-controls"), []);
  assert.deepEqual(values.get("interface-rules"), {});
  values.set("hidden-controls", ["ui/navigation"]);
  values.set("interface-rules", { p: { show: [expand] } });
  assert.equal(controlStatus()(expand).stripe, "striped");
  assert.equal(controlStatus()("ui/navigation/scenes").stripe, "striped");
});

test("tool IDs are scoped to a group and hidden groups leave child choices intact", (t) => {
  const { values } = fixture(t);
  const control = button({ control: "tokens" }),
    tool = button({ tool: "select" }),
    other = button({ tool: "target" });
  const root = { querySelectorAll: (s) => (s.includes("data-control") ? [control] : [tool, other]) };
  function draw(name) {
    renderSceneControls({ control: { name } }, root);
  }
  values.set("hidden-controls", ["left/tokens/select"]);
  draw("tokens");
  assert.ok(tool.classes.has(marker));
  assert.equal(tool.classes.has(hidden), false);
  globalThis.game.user.isGM = false;
  draw("tokens");
  assert.ok(tool.classes.has(hidden));
  assert.equal(tool.classes.has(marker), false);
  assert.equal(other.classes.size, 0);
  draw("notes");
  assert.equal(tool.classes.size, 0);
  values.set("hidden-controls", ["left/tokens", "left/tokens/select"]);
  draw("tokens");
  assert.ok([control, tool, other].every((b) => b.classes.has(hidden)));
  values.set("hidden-controls", ["left/tokens/select"]);
  draw("tokens");
  assert.equal(control.classes.size + other.classes.size, 0);
  assert.ok(tool.classes.has(hidden));
});

test("header buttons are independent by tab, exclude rows and skip untouched directories", (t) => {
  const { values } = fixture(t);
  globalThis.game.user.isGM = false;
  const sort = button({ action: "toggleSort" }),
    row = button({ action: "toggleSort" });
  row.closest = () => ({});
  const root = { classList: button({}).classList, querySelectorAll: t.mock.fn(() => [sort, row]) };
  values.set("hidden-controls", ["right/journal/toggleSort/"]);
  renderTabActions({ tabName: "items" }, root);
  assert.equal(root.querySelectorAll.mock.callCount(), 0);
  renderTabActions({ tabName: "journal" }, root);
  assert.ok(sort.classes.has(hidden));
  assert.equal(row.classes.size, 0);
  values.set("hidden-controls", []);
  renderTabActions({ tabName: "journal" }, root);
  assert.equal(sort.classes.size, 0);
  renderTabActions({ tabName: "journal" }, root);
  assert.equal(root.querySelectorAll.mock.callCount(), 2);
});

test("per-player choices override shared defaults, are reversible and never revive a hidden parent", async (t) => {
  const { values } = fixture(t);
  const a = { id: "a", name: "Anna" },
    b = { id: "b", name: "Bruno" };
  globalThis.game.users = { contents: [globalThis.game.user, a, b] };
  const editor = controlEditor();
  editor.change({ profile: "a" });
  editor.change({ helToggle: "right/actors" });
  editor.change({ helToggle: "ui/hotbar/slot6" });
  editor.change({ profile: "b" });
  editor.change({ helToggle: "ui/hotbar" });
  await editor.save();
  assert.equal(tabHidden("actors", a), false);
  assert.equal(tabHidden("actors", b), true);
  assert.equal(controlStatus()("right/actors").stripe, "mixed");
  assert.equal(controlStatus()("ui/hotbar/slot6").stripe, "striped");
  assert.equal(controlStatus()("ui/hotbar/slot7").stripe, "mixed");
  const next = controlEditor();
  next.change({ profile: "b" });
  next.change({ cmd: "exempt" });
  await next.save();
  assert.equal(controlStatus()("right/actors").stripe, "shown");
  assert.equal(tabHidden("actors", b), false);
  assert.equal(controlStatus()("ui/hotbar/slot6").stripe, "mixed");
  globalThis.game.user = a;
  assert.equal(controlStatus()("ui/hotbar/slot6").hide, true);
  assert.equal(controlStatus()("ui/hotbar/slot7").hide, false);
  values.set("hidden-controls", ["ui/sidebar"]);
  assert.equal(tabHidden("actors", a), true);
  assert.equal(controlStatus()("right/actors").hide, true);
  assert.equal(controlStatus()("right/actors/toggleSort/").hide, true);
  assert.equal(controlStatus()("right/actors").stripe, "");
  globalThis.game.user = b;
  assert.equal(controlStatus()("ui/hotbar/slot6").hide, false);
  assert.equal(controlStatus()("right/actors").hide, false);
});

test("personal recovery and resetting a single choice leave the other profiles untouched", async (t) => {
  const { values } = fixture(t);
  globalThis.game.users = { contents: [{ id: "a", name: "A" }] };
  values.set("interface-rules", { a: { hide: ["ui/camera"], show: ["right/actors"] } });
  const editor = controlEditor();
  editor.change({ profile: "personal" });
  assert.equal(editor.change({ helToggle: "left/stairways" }), false);
  assert.equal(editor.change({ helToggle: "left/stairways/create" }), false);
  editor.change({ helToggle: "left/notes" });
  editor.change({ profile: "a" });
  editor.change({ helReset: "right/actors" });
  await editor.save();
  assert.deepEqual(values.get("personal-controls"), ["left/notes"]);
  assert.equal(controlStatus()("left/notes").hide, true);
  assert.deepEqual(controlStatus()("left/stairways"), { hide: false, stripe: "striped" });
  assert.deepEqual(controlStatus()("left/stairways/create"), { hide: false, stripe: "striped" });
  assert.equal(controlStatus()("right/actors").stripe, "striped");
  assert.equal(controlStatus()("ui/camera").stripe, "striped");
  const another = controlEditor();
  another.change({ profile: "personal" });
  another.change({ cmd: "clear" });
  await another.save();
  assert.deepEqual(values.get("personal-controls"), []);
  assert.deepEqual(values.get("interface-rules").a.hide, ["ui/camera"]);
});

test("player inventories omit GM widgets, accept late additions, and handle clients going offline", async (t) => {
  const { values, writes } = fixture(t);
  values.set("personal-controls", ["left/stairways", "left/stairways/create", "ui/token/locked"]);
  assert.deepEqual(controlStatus()("left/stairways/create"), { hide: false, stripe: "striped" });
  assert.deepEqual(controlStatus()("left/stairways-extra/create"), { hide: false, stripe: "" });
  const editor = controlEditor();
  editor.change({ profile: "personal", side: "areas", group: "ui/token" });
  const panel = editor.render("");
  assert.match(panel, /hel-gm-only" data-stripe="striped"[^>]*>[^]*?fa-user-shield/);
  assert.doesNotMatch(panel, /data-hel-toggle="ui\/token\/(locked|visibility)"/);
  assert.match(panel, /data-hel-toggle="ui\/token\/target"/);
  assert.equal(editor.change({ helToggle: "ui/token/locked" }), false);
  await editor.save();
  assert.deepEqual(writes, []);
  const gm = {
    left: [
      { id: "left/stairways", children: [] },
      { id: "left/tokens", children: [{ id: "left/tokens/unconstrainedMovement" }] },
    ],
    right: [{ id: "right/scenes", children: [] }],
    areas: [{ id: "ui/token", children: [{ id: "ui/token/locked" }, { id: "ui/token/target" }] }],
  };
  const players = [
    {
      id: "a",
      active: true,
      query: async () => [
        ["right", ["right/dice-so-nice", "Dice", "fa-dice"], []],
        [
          "left",
          ["left/test", "Test", "fa-square"],
          [
            ["left/test/widget", "Widget", "fa-plus"],
            ["ui/sidebar", "Bad", ""],
          ],
        ],
        ["areas", ["ui/hotbar", "Not a registered control", ""], []],
      ],
    },
  ];
  const reports = new Map([["a", await inspectControls(players[0])]]);
  const online = playerGroups(gm, players, reports, "a");
  assert.deepEqual(
    online.left.map((g) => g.id),
    ["left/test"],
  );
  assert.deepEqual(
    online.left[0].children.map((c) => c.id),
    ["left/test/widget"],
  );
  assert.equal(online.right[0].id, "right/dice-so-nice");
  assert.deepEqual(online.areas[0].children, [{ id: "ui/token/target" }]);
  assert.equal(online.areas.length, 1);
  const offline = playerGroups(gm, players, new Map(), "a");
  assert.deepEqual(offline.left, [{ id: "left/tokens", children: [] }]);
  assert.equal(offline.right.length, 0);
  assert.equal(playerGroups(gm, players, reports, "personal"), gm);
  globalThis.CONFIG = { queries: {} };
  t.after(() => delete globalThis.CONFIG);
  registerControlQuery();
  assert.equal(globalThis.CONFIG.queries["hidden-entity-links.controls"]({}, { user: players[0] }), null);
});
