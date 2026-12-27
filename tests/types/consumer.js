import api from "../../.generated/types/src/scripts/api.js";
import { MODULE_ID } from "../../.generated/types/src/scripts/constants.js";

/** @type {boolean} */
const hidden = api.isHidden("Actor.example", "player-id");
api.isHidden("Actor.example", "gm-id", true);
console.log(MODULE_ID, hidden);

// @ts-expect-error The API requires a user ID.
api.isHidden("Actor.example");
// @ts-expect-error The GM override must be a boolean.
api.isHidden("Actor.example", "gm-id", "true");
