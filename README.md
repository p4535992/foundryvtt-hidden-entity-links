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

Hidden Entity Links lets a GM control what players see in directories, scene navigation and standard Foundry links. Hide a journal and block its references, or let players open a merchant through a link while keeping the actor out of the directory.

Hidden Entity Links 14.0.0 targets **Foundry VTT 14**. It works without additional modules. When enabled, **libWrapper** also checks calls to the standard document link method.

> [!IMPORTANT]
> Use Foundry ownership to protect private content. This module never changes permissions. Other routes, including macros and tokens, remain available to authorized users. Disable the module and reload to restore native visibility and links.

## Features

- Hide or show individual actors, items, journal entries, roll tables, cards and scenes.
- Set world, type, folder and document rules and check the result for each player.
- Filter directories by each player's ownership level. Manual overrides take priority.
- Block inaccessible links without rewriting journal markup and hide soundtrack names and playlist controls.
- [Set up the interface for one player or everyone](wiki/configuration.md#sidebars). Hide tools, tabs, macro slots and supported module panels, then check the player summary.

## See it in Foundry VTT 14

### Hide a journal and keep its link

Choose **Link only** for Captain Vela so players can open the captain's journal from the voyage log. Choose **Secret** for the ledger to block its link. The GM sees the markers in the editor and directory. Players see neither entry in the directory.

[![Set Secret and Link only in the Foundry 14 sidebar](wiki/images/v14/sidebar-markers.gif)](wiki/videos/v14/sidebar-markers.webm)

[Watch the GM tutorial](wiki/videos/v14/sidebar-markers.webm) · [See the player's view](wiki/videos/v14/player-links.webm) · [Inspect the GM sidebar](wiki/images/v14/gm-sidebar.png)

### Give one player a different interface

In **Edit visibility → Module → Interface**, hide **Actors** for **All players**. Select a player under **Configure for** to show the tab again for that player and hide macro slots 3 and 8. Check **Summary** before saving.

[![The GM sets a shared rule, makes a player exception and hides two macro slots](wiki/images/v14/player-profiles.gif)](wiki/videos/v14/player-profiles.webm)

[Watch the profile tutorial](wiki/videos/v14/player-profiles.webm) · [See the saved exception](wiki/images/v14/profile-actors.png)

### Read the scene markers

[![Three GM navigation entries with yellow, red and blue stripes](wiki/images/v14/scene-navigation-gm.png)](wiki/videos/v14/scene-navigation.webm)

**Yellow** means the scene is hidden from every player's navigation bar. **Red** means visibility differs by player. **Blue** means the scene is explicitly shown to everyone. Click a yellow or red scene as GM to see who is missing it and why.

<details>
<summary>Using Carolingian UI? See how to hide the separate navigation arrow.</summary>

Under **Interface → Scene navigation**, hide **Expand navigation** to remove just the arrow. Hide **Entire section** to remove the bar and the arrow together.

[![The GM hides Expand navigation and keeps Scene list visible](wiki/images/v14/carolingian-navigation.png)](wiki/videos/v14/carolingian-ui.webm)

[Watch the player view](wiki/videos/v14/carolingian-ui.webm) to see the navigation change and the sidebar skip a tab hidden by Carolingian UI.

</details>

For a new world, start with [world defaults](wiki/videos/v14/world-defaults.webm) and [folder rules and exceptions](wiki/videos/v14/folder-rules.webm).

[Browse all seven tutorials and GIFs](wiki/tutorials.md) · [View the screenshot gallery](wiki/screenshots.md)

## Installation

For a published version, open [Releases](https://github.com/p4535992/foundryvtt-hidden-entity-links/releases) and choose a release for your Foundry generation. Copy the link to its **module.json** asset, then paste it into **Setup → Add-on Modules → Install Module → Manifest URL**.

For a local build, extract `module.zip` into `Data/modules/`. Check that the manifest is at `Data/modules/hidden-entity-links/module.json` and restart Foundry. Enable **Hidden Entity Links** under **Manage Modules** in your world.

Back up the world before upgrading. Existing Hide and Show overrides carry over. Check [navigation and ownership](wiki/configuration.md#scenes-and-navigation) on scenes managed by an earlier release.

## Hide your first actor

1. As GM, open **Configure Settings → Hidden Entity Links → Edit visibility**. Select **Actors**, enable rules and save.
2. Right-click a merchant in the Actors directory and choose **Visibility and links**.
3. Choose **Link only** to keep a direct link available or **Secret** to prevent opening through that link. Players still see the title by default.
4. Choose a player, check the rule summary and save. Use **Clear local rules** to inherit again.

> [!IMPORTANT]
> Use Foundry ownership to protect private content. This module never changes permissions. Other routes, including macros and tokens, remain available to authorized users. Disable the module and reload to restore native visibility and links.

To show inaccessible links as plain text, open **Edit visibility → Module**, enable **Block inaccessible links** and **Replace blocked links**, then save. See [link options](wiki/configuration.md#links-and-player-access) for the difference between **Text only** and **Mask**.

See the [settings and permission examples](wiki/configuration.md) or [browse the guides](wiki/README.md).

## Issues

Search [GitHub Issues](https://github.com/p4535992/foundryvtt-hidden-entity-links/issues) before opening a report. Include the affected document type, ownership level and what the GM and player each see. You can also use [Bug Reporter](https://foundryvtt.com/packages/bug-reporter/).

## Credits

Thanks to Erceron (earlSt1) for contributing. See [credits and third-party notices](THIRD_PARTY_NOTICES.md) for the projects that inspired the module.

[Support Erceron on Ko-fi](https://ko-fi.com/erceron) · [Support p4535992 on Patreon](https://www.patreon.com/p4535992) · [Help translate the module](https://weblate.foundryvtt-hub.com/engage/hidden-entity-links/)

## License

Hidden Entity Links is distributed under [Creative Commons Attribution 4.0 International](LICENSE). Foundry VTT has its own [license and terms for package development](https://foundryvtt.com/article/license/). See [third-party notices](THIRD_PARTY_NOTICES.md) for the template license and acknowledgements.
