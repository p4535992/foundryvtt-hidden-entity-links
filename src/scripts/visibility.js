import { interfaceRules, interfaceView, tabHidden } from "./control-rules.js";
import { MODULE_ID } from "./constants.js";
import { directories, HiddenEntityLinkPermissions as Filter } from "./hidden-entity-link-models.js";

/** Only the GM editor supplies pending changes. Live views always use saved settings. */
export function setting(key, changes) {
  return changes?.[key] ?? game.settings.get(MODULE_ID, key);
}

/** Match a directory filter using Foundry's effective permissions, including individual grants. */
export function matchesFilter(doc, user, filter) {
  const levels = CONST.DOCUMENT_OWNERSHIP_LEVELS;
  if (filter === Filter.NONE) return !doc.testUserPermission(user, levels.LIMITED);
  if (filter === Filter.LIMITED) return !doc.testUserPermission(user, levels.OBSERVER);
  if (filter === Filter.OBSERVER) return !doc.testUserPermission(user, levels.OWNER);
  if (filter === Filter.OWNER) return true;
  if (filter === Filter.ONLY_LIMITED) return doc.testUserPermission(user, levels.LIMITED, { exact: true });
  if (filter === Filter.ONLY_OBSERVER) return doc.testUserPermission(user, levels.OBSERVER, { exact: true });
  return false;
}

/** Read a directory's settings once per render. Null means the directory is disabled. */
export function directoryFilter(type) {
  const group = directories[type];
  if (!group || !setting("hide-" + group)) return null;
  return type === "Scene" ? Filter.EMPTY : setting("level-permission-" + group);
}

/** Read just the editable settings on this scope, without copying inherited values. */
export function localRule(scope) {
  const flags = scope.flags?.[MODULE_ID] ?? {};
  const folder = scope.documentName === "Folder";
  const rule =
    typeof scope === "string"
      ? setting("rules")?.[scope]
      : folder
        ? flags.rules
        : {
            list: flags.hidden === true ? "hide" : flags.hidden === false ? "show" : undefined,
            link: flags.link,
          };
  return {
    list: ["show", "hide"].includes(rule?.list) ? rule.list : undefined,
    link: ["auto", "mask", "allow", "text"].includes(rule?.link) ? rule.link : undefined,
    ...(folder ? { deep: rule?.deep !== false, container: flags.hidden === true } : {}),
  };
}

const tabs = { JournalEntry: "journal", RollTable: "tables" };

/** A short-lived resolver. Memoize shared ancestors only for this batch or unsaved preview. */
export function ruleContext(type, draft) {
  const group = directories[type];
  const preview = draft?.type === type ? draft : null;
  const filter = preview ? (preview.enabled ? preview.filter : null) : directoryFilter(type);
  if (filter === null) return null;
  const read = (scope) => (draft?.scope === scope ? draft.rule : localRule(scope));
  const defaults = read("world");
  const category = read(type);
  const base = {
    list: category.list || (filter ? "filter" : defaults.list),
    listSource: category.list || filter ? type : "world",
    link: category.link || defaults.link || "auto",
    linkSource: category.link ? type : "world",
    blocker: null,
  };
  const cache = new Map();
  const tabCache = new Map();
  function inherit(folder, direct = true) {
    if (!folder || typeof folder !== "object") return base;
    const key = direct ? "direct" : "nested";
    let memo = cache.get(folder);
    if (!memo) {
      memo = {};
      cache.set(folder, memo);
    }
    if (memo[key]) return memo[key];
    const parent = inherit(folder.folder, false);
    const rule = read(folder);
    const applies = direct || rule.deep !== false;
    return (memo[key] = {
      list: (applies && rule.list) || parent.list,
      listSource: applies && rule.list ? folder : parent.listSource,
      link: (applies && rule.link) || parent.link,
      linkSource: applies && rule.link ? folder : parent.linkSource,
      blocker: rule.container ? folder : parent.blocker,
    });
  }
  return {
    /** Resolve rules for this folder and its ancestors. */
    inherit,
    filter,
    draft,
    replaceLinks: setting("replace-links", draft?.options),
    /** Cache this preview separately for each player. */
    hidesTab(user) {
      if (!tabCache.has(user)) tabCache.set(user, tabHidden(tabs[type] ?? group, user));
      return tabCache.get(user);
    },
  };
}

function directOverride(doc, context) {
  if (context.draft?.scope === doc) {
    const rule = context.draft.rule;
    if (doc.documentName === "Folder") return rule.container;
    return rule.list ? rule.list === "hide" : undefined;
  }
  return doc.getFlag(MODULE_ID, "hidden");
}

/** Describe the GM marker from fixed rules. Ownership filters depend on the player, so they never imply a secret here. */
export function markerKind(doc, context, markInherited = false) {
  if (!context) return null;
  const local = context.draft?.scope === doc ? context.draft.rule : localRule(doc);
  const folder = doc.documentName === "Folder";
  if (folder && local.container) return "hidden";
  if (folder && !local.list && !local.link) return null;
  const path = context.inherit(doc.folder);
  const list = local.list || path.list;
  const link = local.link || path.link;
  if ((!folder && path.blocker) || list === "hide") {
    if (link === "allow") return "merchant";
    if (link === "text" && context.replaceLinks) return "text";
    return "secret";
  }
  if (link === "mask" || link === "text") return context.replaceLinks ? link : "block";
  if (local.list === "show") return "show";
  if (local.link || (markInherited && !folder)) return "inherit";
  return null;
}

/** Resolve the document independently of the sidebar tab or a hidden parent container. */
export function hiddenByRule(doc, user, context) {
  if (!context || doc.pack) return false;
  const override = directOverride(doc, context);
  if (typeof override === "boolean") return override;
  if (doc.documentName === "Folder") return false;
  const rule = context.inherit(doc.folder);
  return rule.list === "filter" ? matchesFilter(doc, user, context.filter) : rule.list === "hide";
}

/** Whether an entry or a containing folder is hidden for a player. */
export function hiddenInPath(doc, user, context) {
  return !!context && (hiddenByRule(doc, user, context) || !!context.inherit(doc.folder).blocker);
}

/** Check the legacy document rule without counting hidden containers or tabs. */
export function isHidden(doc, user, evenForGm = false) {
  if (!doc || !user || (user.isGM && !evenForGm) || doc.pack) return false;
  const type = doc.documentName === "Folder" ? doc.type : doc.documentName;
  return hiddenByRule(doc, user, ruleContext(type));
}

/** Resolve an embedded link against its world parent, keeping page-specific access checks. */
export function rootDocument(doc) {
  while (doc?.parent) doc = doc.parent;
  return doc;
}

/** A world-wide minimum can also apply to types with no directory context. */
export function explainVisibility(
  target,
  user,
  context = ruleContext(rootDocument(target)?.documentName),
  options = context?.draft?.options,
) {
  const doc = rootDocument(target);
  const managed = !!context && !user.isGM && !doc.pack;
  const inherited = managed ? context.inherit(doc.folder) : null;
  const local = managed ? (context.draft?.scope === doc ? context.draft.rule : localRule(doc)) : {};
  const hidden = managed && hiddenByRule(doc, user, context);
  const blocker = inherited?.blocker;
  const tab = context
    ? context.hidesTab(user)
    : tabHidden(tabs[doc.documentName] ?? directories[doc.documentName], user);
  const policy = local.link || inherited?.link || "auto";
  const disguise = !user.isGM && setting("disguise-unreachable-links", options);
  const minimum = disguise ? Math.max(1, setting("level-permission-disguise-unreachable-links", options) - 1) : 1;
  let link = "allow";
  if (policy === "mask" || (policy === "auto" && (hidden || blocker))) link = "mask";
  else if (policy === "text" || ((managed || disguise) && !target.testUserPermission?.(user, minimum))) link = "text";
  return {
    managed,
    hidden,
    blockedBy: blocker?.uuid ?? null,
    tabHidden: tab,
    directoryHidden: !!(hidden || blocker || tab),
    listSource: local.list ? doc.uuid : (inherited?.listSource?.uuid ?? inherited?.listSource),
    linkSource: local.link ? doc.uuid : (inherited?.linkSource?.uuid ?? inherited?.linkSource),
    link,
    linkBlocked: link !== "allow",
    policy,
  };
}
/** Share one scene context across the navigation rows and all players in this render. */
export function navigationRule(user, draft) {
  if (user?.isGM) return null;
  const context = ruleContext("Scene", draft);
  if (!context) return null;
  return {
    context,
    overrides: draft?.type === "Scene" ? draft.navigation : setting("hide-scenes-nav"),
    filter: setting("level-permission-scenes-nav", draft?.options),
  };
}

function navigationFilter(scene, user, rule) {
  if (!rule) return null;
  if (rule.overrides) {
    const path = rule.context.inherit(scene.folder);
    if (path.blocker) return "navFolder";
    const override = directOverride(scene, rule.context);
    if (typeof override === "boolean") return override ? "navRule" : null;
    if (path.list) return path.list === "hide" ? "navRule" : null;
  }
  if (!user && rule.filter !== Filter.OWNER) return null;
  return matchesFilter(scene, user, rule.filter) ? "navFilter" : null;
}

/** Only apply the module's filter to rows Foundry has already rendered for the player. */
export function hideNavigation(scene, user, rule = navigationRule(user)) {
  return !user.isGM && !!navigationFilter(scene, user, rule);
}

/** Describe a player's route through the bar, independently of links and scene entry. */
export function navigationReason(scene, user, rule, view) {
  if (view.hides("ui/navigation") || view.hides("ui/navigation/scenes")) return "navBar";
  const reason = navigationFilter(scene, user, rule);
  if (reason) return reason;
  // Foundry also lists the active scene and the scene currently viewed by that user.
  if (scene.active || (user.active && user.viewedScene === scene.id)) return null;
  if (!scene.navigation) return "navOff";
  if (!scene.testUserPermission(user, CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED)) return "navAccess";
  return null;
}

/** Resolve the GM's per-scene indication. Never use the GM's own visibility as a player's. */
export function navigationSummary(rule) {
  const rules = interfaceRules();
  const players = rules.players.map((user) => ({ user, view: interfaceView(rules, user.id) }));
  return (scene) => {
    const reasons = new Map();
    if (!players.length) {
      const reason = navigationFilter(scene, null, rule);
      if (reason) reasons.set(reason, []);
      return { stripe: reason ? "striped" : "", reasons };
    }
    let hidden = 0;
    for (const { user, view } of players) {
      const reason = navigationReason(scene, user, rule, view);
      if (!reason) continue;
      hidden++;
      if (!reasons.has(reason)) reasons.set(reason, []);
      reasons.get(reason).push(user.name);
    }
    const explicit =
      rule.overrides &&
      (directOverride(scene, rule.context) === false || rule.context.inherit(scene.folder).list === "show");
    const stripe = hidden ? (hidden === players.length ? "striped" : "mixed") : explicit ? "shown" : "";
    return { stripe, reasons };
  };
}

/** Resolve UUIDs synchronously. Invalid or unavailable links may be present in rich text. */
export function resolveDocument(uuid) {
  if (!uuid) return null;
  try {
    return foundry.utils.fromUuidSync(uuid) ?? null;
  } catch {
    return null;
  }
}
