import { MODULE_ID } from "./constants.js";

// ================================
// Logger utility
// ================================
/** Log module diagnostics and display Foundry notifications. */
export default class Logger {
  /** Check the module and developer mode debug flags. */
  static get DEBUG() {
    return (
      game.settings.get(MODULE_ID, "debug") ||
      game.modules.get("_dev-mode")?.api?.getPackageDebugValue(MODULE_ID, "boolean")
    );
  }
  // export let debugEnabled = 0;
  // 0 = none, warnings = 1, debug = 2, all = 3

  /** Write a message when debug logging is enabled. */
  static debug(msg, ...args) {
    try {
      if (
        game.settings.get(MODULE_ID, "debug") ||
        game.modules.get("_dev-mode")?.api?.getPackageDebugValue(MODULE_ID, "boolean")
      ) {
        console.log(`DEBUG | ${MODULE_ID} | ${msg}`, ...args);
      }
    } catch (e) {
      console.error(e.message);
    }
    return msg;
  }

  /** Log a group of diagnostic values. */
  static logObject(...args) {
    return this.log("", args);
  }

  /** Write a message with the module ID. */
  static log(message, ...args) {
    try {
      message = `${MODULE_ID} | ${message}`;
      console.log(message.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return message;
  }

  /** Show a user notification and log the message. */
  static notify(message, ...args) {
    try {
      message = `${MODULE_ID} | ${message}`;
      ui.notifications?.notify(message);
      console.log(message.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return message;
  }

  /** Log information and optionally notify the user. */
  static info(info, notify = false, ...args) {
    try {
      info = `${MODULE_ID} | ${info}`;
      if (notify) {
        ui.notifications?.info(info);
      }
      console.log(info.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return info;
  }

  /** Log a warning and optionally notify the user. */
  static warn(warning, notify = false, ...args) {
    try {
      warning = `${MODULE_ID} | ${warning}`;
      if (notify) {
        ui.notifications?.warn(warning);
      }
      console.warn(warning.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return warning;
  }

  /** Report an error with additional context in the console. */
  static errorObject(...args) {
    return this.error("", false, args);
  }

  /** Log an error and return an Error instance for the caller. */
  static error(error, notify = true, ...args) {
    try {
      error = `${MODULE_ID} | ${error}`;
      if (notify) {
        ui.notifications?.error(error);
      }
      console.error(error.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return new Error(error.replace("<br>", "\n"));
  }

  /** Prefix a warning with the current time. */
  static timelog(message) {
    this.warn(Date.now(), message);
  }

  /** Look up a localized message. */
  static i18n = (key) => {
    return game.i18n.localize(key)?.trim();
  };

  /** Format a localized message with the supplied values. */
  static i18nFormat = (key, data = {}) => {
    return game.i18n.format(key, data)?.trim();
  };

  // setDebugLevel = (debugText): void => {
  //   debugEnabled = { none: 0, warn: 1, debug: 2, all: 3 }[debugText] || 0;
  //   // 0 = none, warnings = 1, debug = 2, all = 3
  //   if (debugEnabled >= 3) CONFIG.debug.hooks = true;
  // };

  /** Create warning markup for a dialog. */
  static dialogWarning(message, icon = "fas fa-exclamation-triangle") {
    return `<p class="${MODULE_ID}-dialog">
        <i style="font-size:3rem;" class="${icon}"></i><br><br>
        <strong style="font-size:1.2rem;">${MODULE_ID}</strong>
        <br><br>${message}
    </p>`;
  }
}
