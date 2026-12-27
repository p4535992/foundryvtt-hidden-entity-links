import { MODULE_ID, MODULE_TITLE } from "../constants.js";
import API from "../api.js";
import { setSocket } from "../../module.js";
import Logger from "../logger.js";

export let hiddenEntityLinkSocket;

/** Register the directory refresh callback once per client. */
export function registerSocket() {
  Logger.debug(`Registering ${MODULE_TITLE} socket`);
  if (hiddenEntityLinkSocket) {
    return hiddenEntityLinkSocket;
  }
  hiddenEntityLinkSocket = socketlib.registerModule(MODULE_ID);

  hiddenEntityLinkSocket.register("renderSpecificSidebar", (...args) => API.renderSpecificSidebarArr(...args));

  setSocket(hiddenEntityLinkSocket);
  return hiddenEntityLinkSocket;
}
