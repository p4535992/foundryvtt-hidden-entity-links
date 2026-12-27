import { MODULE_ID } from "./constants.js";
import { directories } from "./hidden-entity-link-models.js";
import { explainVisibility, resolveDocument, rootDocument, ruleContext, setting } from "./visibility.js";

const linkSelector = "a.content-link, a[data-link][data-uuid]";
const selector = linkSelector + ", span.hel-inert";
const originals = new WeakMap();

function linkPolicy(target, contexts) {
  const type = rootDocument(target)?.documentName;
  if (!contexts.has(type)) contexts.set(type, ruleContext(type));
  return explainVisibility(target, game.user, contexts.get(type)).link;
}

/** Evaluate an enriched link for the current player. */
export function modeFor(link, contexts) {
  const { uuid, pack } = link.dataset;
  if (pack || uuid?.startsWith("Compendium.")) {
    if (!setting("disguise-unreachable-links")) return "allow";
    const collection = pack
      ? game.packs.get(pack)
      : game.packs.find((p) => uuid.startsWith("Compendium." + p.collection + "."));
    return collection?.visible ? "allow" : "text";
  }
  const doc = resolveDocument(uuid);
  if (doc) return linkPolicy(doc, contexts);
  return setting("disguise-unreachable-links") && (uuid || link.classList.contains("broken")) ? "text" : "allow";
}

/** Default to preserving the anchor and its label, including markup added by other modules. */
export function presentation(mode, replace = setting("replace-links")) {
  return (mode === "mask" || mode === "text") && !replace ? "block" : mode;
}

// Keep the original anchor off the DOM. No UUID, tooltip, drag data or label on a masked span.
function update(node, cache, contexts) {
  const link = originals.get(node) ?? node;
  if (node.closest("[contenteditable=true], .ProseMirror")) return;
  const { uuid } = link.dataset;
  let mode = uuid && cache.get(uuid);
  if (!mode) {
    mode = modeFor(link, contexts);
    if (uuid) cache.set(uuid, mode);
  }
  if (mode === "allow") {
    if (node !== link) node.replaceWith(link);
    return;
  }
  const span = node === link ? link.ownerDocument.createElement("span") : node;
  span.className = "hel-inert hel-" + mode;
  const label = mode === "mask" ? game.i18n.localize(MODULE_ID + ".panel.maskedTitle") : link.textContent.trim();
  if (span.textContent !== label) span.textContent = label;
  if (node === link) {
    originals.set(span, link);
    link.replaceWith(span);
  }
}

/** Re-evaluate only enriched anchors and previously substituted labels. */
export function renderLinks(root, changed) {
  if (game.user.isGM || !setting("replace-links")) return;
  const cache = new Map(),
    contexts = new Map();
  for (const node of root.querySelectorAll(selector)) {
    if (changed) {
      const uuid = (originals.get(node) ?? node).dataset.uuid;
      if (!uuid || (!changed.has(uuid) && !changed.has(uuid.split(".", 2).join(".")))) continue;
    }
    update(node, cache, contexts);
  }
}

let scheduled = false;
let pending = new Set();
/** Coalesce changes on open sheets and chat into a single pass per frame. */
export function refreshLinks(uuid) {
  if (!globalThis.document || game.user.isGM || !setting("replace-links")) return;
  if (uuid) pending?.add(uuid);
  else pending = null;
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const changed = pending;
    pending = new Set();
    renderLinks(document, changed);
  });
}

function guard(event) {
  const link = event.target.closest?.(linkSelector);
  if (!link || game.user.isGM || modeFor(link, new Map()) === "allow") return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.type === "click")
    blockedNotice(link.dataset.uuid?.startsWith("Scene.") && resolveDocument(link.dataset.uuid));
}

function blockedNotice(target) {
  let message = "blockedNotice";
  if (target?.documentName === "Scene") {
    const info = explainVisibility(target, game.user);
    if (info.link === "text" && info.policy !== "text") message = "sceneMinimumLink";
    else if (info.link === "mask" && (info.hidden || info.blockedBy)) message = "sceneSecretLink";
    else message = "sceneBlockedLink";
  }
  ui.notifications?.warn(game.i18n.localize(MODULE_ID + ".panel." + message));
}

// Foundry 14's private TextEditor click listener delegates to this document method.
// Other modules and detached windows can also call it without a click in the main DOM.
function onDocumentLink(wrapped, ...args) {
  if (game.user.isGM || this.pack || linkPolicy(this, new Map()) === "allow") return wrapped(...args);
  blockedNotice(this);
  return false;
}

function registerWrappers() {
  const lib = globalThis.libWrapper;
  if (!lib?.register || !game.modules.get("lib-wrapper")?.active) return;
  for (const type of [...Object.keys(directories), "JournalEntryPage"]) {
    if (!globalThis.CONFIG?.[type]?.documentClass?.prototype?._onClickDocumentLink) continue;
    const path = `CONFIG.${type}.documentClass.prototype._onClickDocumentLink`;
    try {
      lib.register(MODULE_ID, path, onDocumentLink, "MIXED");
    } catch (error) {
      console.warn(MODULE_ID, path, error);
    }
  }
}

/** Check activation at the time of use, without requiring a render pass or a particular sheet. */
export function watchLinks() {
  if (!globalThis.document || game.user.isGM) return;
  registerWrappers();
  for (const type of ["click", "auxclick", "dragstart", "contextmenu"]) document.addEventListener(type, guard, true);
  Hooks.on("activateNote", (note) => {
    const target = note.document?.page ?? note.document?.entry;
    if (target && !game.user.isGM && linkPolicy(target, new Map()) !== "allow") return false;
  });
  updatePresentation();
}

let observer;
/** Only opt-in title replacement needs to observe the DOM. Restore the exact anchors when disabled. */
export function updatePresentation() {
  if (!globalThis.document || game.user.isGM) return;
  if (!setting("replace-links")) {
    if (!observer) return;
    observer.disconnect();
    observer = undefined;
    for (const node of document.querySelectorAll("span.hel-inert")) {
      const link = originals.get(node);
      if (link) node.replaceWith(link);
    }
    return;
  }
  if (observer) return;
  observer = new MutationObserver((records) => {
    const cache = new Map(),
      contexts = new Map();
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1 || !node.isConnected || originals.has(node)) continue;
        if (node.matches(linkSelector)) update(node, cache, contexts);
        else if (node.childElementCount)
          for (const link of node.querySelectorAll(linkSelector)) update(link, cache, contexts);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  renderLinks(document);
}
