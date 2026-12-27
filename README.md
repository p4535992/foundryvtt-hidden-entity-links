# Hidden Entity Links

> [!NOTE]
> [Report a bug or request a feature](https://github.com/p4535992/foundryvtt-hidden-entity-links/issues).

![Latest Release Download Count](https://img.shields.io/github/downloads/p4535992/foundryvtt-hidden-entity-links/latest/module.zip?color=2b82fc&label=DOWNLOADS&style=for-the-badge)
[![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fhidden-entity-links&colorB=006400&style=for-the-badge)](https://forge-vtt.com/bazaar#package=hidden-entity-links)
![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-hidden-entity-links%2Fmain%2Fsrc%2Fmodule.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=orange&style=for-the-badge)
![Latest release](https://img.shields.io/github/v/release/p4535992/foundryvtt-hidden-entity-links?style=for-the-badge)
[![Foundry Hub Endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Fhidden-entity-links%2Fshield%2Fendorsements&style=for-the-badge)](https://www.foundryvtt-hub.com/package/hidden-entity-links/)
![GitHub all releases](https://img.shields.io/github/downloads/p4535992/foundryvtt-hidden-entity-links/total?style=for-the-badge)

[![JavaScript](https://img.shields.io/badge/source-JavaScript-f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/build-Vite-646cff)](https://vite.dev/guide/)
[![License: CC BY 4.0](https://img.shields.io/badge/license-CC_BY_4.0-blue)](LICENSE)

## Summary

Hidden Entity Links lets a GM keep documents out of the players’ sidebar while keeping direct links available to players with the right permissions. For example, players can open a merchant from a scene without browsing every merchant in the Actors directory.

This version targets **Foundry VTT 12** and requires **[libWrapper](https://github.com/ruipin/fvtt-lib-wrapper)** and **[socketlib](https://github.com/manuelVo/foundryvtt-socketlib)**.

## Features

- Hide or show individual actors, items, journal entries, roll tables, cards and scenes.
- Hide a folder or apply a visibility override to the documents directly inside it.
- Filter directories by each player's ownership level. Manual overrides take priority.
- Turn inaccessible links into plain text and hide selected sidebar tabs, soundtrack names and playlist controls.

![A GM changes sidebar visibility with the context menu](wiki/images/hidden-entity-links.gif)

## Installation

1. In Foundry, open **Setup → Add-on Modules → Install Module**.
2. Search for **Hidden Entity Links** or paste the [release manifest URL](https://github.com/p4535992/foundryvtt-hidden-entity-links/releases/latest/download/module.json) into **Manifest URL** and select **Install**.
3. Install **libWrapper** and **socketlib** if prompted.
4. Open your world and enable all three modules under **Manage Modules**.

For a specific version, use the `module.json` attached to the corresponding [release](https://github.com/p4535992/foundryvtt-hidden-entity-links/releases).

## Hide your first actor

1. As GM, open **Configure Settings → Hidden Entity Links**, enable hiding for **Actors**, save and reload when prompted.
2. Right-click a merchant in the Actors directory and select **Hide entity**.
3. Check the directory and the merchant's link as a player. Keep Foundry ownership set to the access that player needs.
4. Select **Unhide/Unshow entity** to return to the permission rule, or **Show entity** to override it.

> [!IMPORTANT]
> Use Foundry ownership to protect private content. Hiding a sidebar entry alone does not revoke access. The optional [scene navigation setting](wiki/configuration.md#scenes-and-navigation) can also change the scene's default ownership.

See the [settings and permission examples](wiki/configuration.md) or [browse the guides](wiki/README.md).

## Issues

Search [GitHub Issues](https://github.com/p4535992/foundryvtt-hidden-entity-links/issues) before opening a report. Include the affected document type, ownership level and what the GM and player each see. You can also use [Bug Reporter](https://foundryvtt.com/packages/bug-reporter/).

## Credits

Thanks to Erceron (earlSt1) for contributing. See [credits and third-party notices](THIRD_PARTY_NOTICES.md) for the projects that inspired the module.

[Support Erceron on Ko-fi](https://ko-fi.com/erceron) · [Support p4535992 on Patreon](https://www.patreon.com/p4535992) · [Help translate the module](https://weblate.foundryvtt-hub.com/engage/hidden-entity-links/)

## License

Hidden Entity Links is distributed under [Creative Commons Attribution 4.0 International](LICENSE). Foundry VTT has its own [license and terms for package development](https://foundryvtt.com/article/license/). See [third-party notices](THIRD_PARTY_NOTICES.md) for the template license and acknowledgements.
