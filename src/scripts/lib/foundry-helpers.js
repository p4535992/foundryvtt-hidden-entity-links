// =============================
// Module Generic function
// =============================

/** Resolve a UUID to its token or document. */
export async function getToken(documentUuid) {
  // const document = await fromUuid(documentUuid);
  //@ts-ignore
  const document = fromUuidSync(documentUuid);
  //@ts-ignore
  return document?.token ?? document;
}

/** Find the current user’s tokens, optionally preferring selected tokens. */
export function getOwnedTokens(priorityToControlledIfGM) {
  const gm = game.user?.isGM;
  if (gm) {
    if (priorityToControlledIfGM) {
      const arr = canvas.tokens?.controlled;
      if (arr && arr.length > 0) {
        return arr;
      } else {
        return canvas.tokens?.placeables;
      }
    } else {
      return canvas.tokens?.placeables;
    }
  }
  if (priorityToControlledIfGM) {
    const arr = canvas.tokens?.controlled;
    if (arr && arr.length > 0) {
      return arr;
    }
  }
  let ownedTokens = canvas.tokens?.placeables.filter((token) => token.isOwner && (!token.document.hidden || gm));
  if (ownedTokens.length === 0 || !canvas.tokens?.controlled[0]) {
    ownedTokens = canvas.tokens?.placeables.filter(
      (token) => (token.observer || token.isOwner) && (!token.document.hidden || gm),
    );
  }
  return ownedTokens;
}

/** Check for a dotted document identifier. */
export function is_UUID(inId) {
  return typeof inId === "string" && (inId.match(/\./g) || []).length && !inId.endsWith(".");
}

/** Read the UUID from a document or placeable. */
export function getUuid(target) {
  // If it's an actor, get its TokenDocument
  // If it's a token, get its Document
  // If it's a TokenDocument, just use it
  // Otherwise fail
  const document = getDocument(target);
  return document?.uuid ?? false;
}

/** Unwrap a placeable to its Foundry document. */
export function getDocument(target) {
  if (target instanceof foundry.abstract.Document) return target;
  return target?.document;
}

/** Test for a finite numeric value. */
export function is_real_number(inNumber) {
  return !isNaN(inNumber) && typeof inNumber === "number" && isFinite(inNumber);
}

/** Check whether any GM is online. */
export function isGMConnected() {
  return !!Array.from(game.users).find((user) => user.isGM && user.active);
}

/** Use the active GM check for callers that require socketlib. */
export function isGMConnectedAndSocketLibEnable() {
  return isGMConnected();
}

/** Resolve after the requested delay in milliseconds. */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Check whether this user is a connected GM. */
export function isActiveGM(user) {
  return user.active && user.isGM;
}

/** List all connected GMs. */
export function getActiveGMs() {
  return game.users?.filter(isActiveGM);
}

/** Select the connected GM with the lowest user ID. */
export function isResponsibleGM() {
  if (!game.user?.isGM) return false;
  return !getActiveGMs()?.some((other) => other.id < game.user?.id);
}

// =============================
// Module specific function
// =============================

/** Force a refresh of scene navigation. */
export const resetNavbar = function () {
  ui.nav.render(true);
};
