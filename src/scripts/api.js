import { MODULE_ID } from "./constants.js";
import { HiddenEntityLinks } from "./hidden-entity-links.js";
import { explainVisibility, isHidden, resolveDocument } from "./visibility.js";

const api = {
  hiddenEntityLinks: new HiddenEntityLinks(),

  /**
   * Check the module's document rule for a world user. Core access checks remain separate.
   * @param {string} documentUuid Foundry document UUID.
   * @param {string} userId World user ID.
   * @param {boolean} [evenForGm] Apply the rule to a GM as well.
   * @returns {boolean} Whether the module hides this document.
   */
  isHidden(documentUuid, userId, evenForGm = false) {
    return isHidden(resolveDocument(documentUuid), game.users.get(userId), evenForGm);
  },

  /** Describe the player-facing directory path and standard content link. */
  explainVisibility(documentUuid, userId) {
    const target = resolveDocument(documentUuid);
    const user = game.users.get(userId);
    return target && user && !target.pack ? explainVisibility(target, user) : null;
  },

  /** Restore this client's interface without resetting player rules or document settings. */
  async resetInterface() {
    if (game.user.isGM) await game.settings.set(MODULE_ID, "personal-controls", []);
    await game.settings.set(MODULE_ID, "hide-camera", false);
  },

  /** Request a local refresh of the specified world directory. */
  async renderSpecificSidebarArr(documentName) {
    await game.collections.get(documentName)?.directory?.render({ force: false });
  },
};

export default api;
