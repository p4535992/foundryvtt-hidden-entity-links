# Changelog

Changes follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Historical dates come from the repository's release tags.

## [Unreleased]

### Added

- Added per-scene GM navigation stripes, player-specific navigation summaries and Foundry notifications that explain hidden entries and blocked scene links. Native scene changes and ownership stay intact.
- Added per-player interface profiles, exemptions and a personal GM view. The editor detects controls on connected players, filters GM tools and shows a summary.
- Added individual macro slots, optional panels, late toolbar buttons and GM stripes for hidden, explicitly visible and mixed states. Existing tab choices carry over.

### Changed

- GM-only controls such as Stairways now show yellow and black stripes and a read-only shield in **My UI (GM)**. Striped controls and scene names use semibold white text over a darker background.
- The visibility editor now groups link replacement, minimum access and GM markers under Module. Both scene navigation filters are under Scenes. Saved world settings carry over.
- Blocked links keep the original markup and title by default. Enable **Replace blocked links** to use the previous masking and plain text options. Optional libWrapper integration checks direct document link activations.
- The visibility editor puts Secret, Link only and Standard first, groups entries by folder and shows which document types are enabled.
- Refreshed the Foundry 14 screenshots and English video tutorials. New recordings cover player profiles, macro slots and Carolingian UI.

### Fixed

- Carolingian UI's detached scene navigation toggle now follows **Expand navigation** and the whole navigation bar. Existing rules for the extra button still work.
- Hiding the active sidebar tab now selects an available tab in display order, skipping tabs hidden or disabled by other modules.

## [14.0.0] - 2026-12-27

### Added

- The editor previews the GM sidebar. Secret and Link only use distinct stripe directions, colors, icons and labels.
- Added the English and Italian visibility editor, inherited defaults, per-player previews and read-only access indicators.
- Standard content links in journals, sheets and chat now follow the selected link policy. Auto masks hidden entries, including pages inside a hidden journal. Use Link only to keep a direct link. Blocked journal references also prevent map note activation.
- Added Foundry VTT 14 sidebar controls for Macros and Placeables and a character picker filter for actor folders.

### Fixed

- Hiding a scene now preserves its ownership, navigation setting and names. Review scenes changed by earlier releases to restore any previous values manually.
- Showing a single item saves the override. Hiding the Actors tab leaves Items visible. Connected players see directory changes without reloading.
- Restricted journal links keep their label as plain text in the player view. The original journal stays intact.

### Changed

- Refresh only the changed rows in the sidebar and its popouts. Repeated links to the same UUID share one access check per sheet render.
- Target Foundry VTT 14 and use native directory menus, document updates and ApplicationV2 render hooks. Existing world settings and document overrides retain their keys.
- Reorganized the player guide, permission examples, API reference and development instructions.
- Moved builds and release packaging to the JavaScript module template. Developers should follow the [new setup instructions](wiki/development.md#local-setup).

### Removed

- Removed the libWrapper and socketlib requirements.
- Retired the Svelte build configuration, Husky hooks and automatic build on release publication.

## [12.0.0] - 2024-08-24

### Changed

- Updated Hidden Entity Links for Foundry VTT 12.

## [1.3.0] - 2024-07-23

### Changed

- **Breaking change** — began the switch to Foundry VTT 12. Stay on a compatible earlier release for older worlds.

## [1.2.5] - 2024-06-15

### Changed

- Updated the module manifest for Foundry VTT 12.

## [1.2.4] - 2023-10-06

### Removed

- Moved the GM-only table roll feature to Better Rolltables. The sidebar can still hide roll table entries.

## [1.2.3] - 2023-09-09

### Added

- Added `specificFolderActorsOnPlayerList` to restrict character choices to permitted actors in one folder.

### Changed

- Updated module settings.

## [1.2.2] - 2023-08-29

### Added

- Added the option to hide or unhide a folder independently of its contents.

### Fixed

- Fixed several issues with Foundry VTT 11.

## [1.2.1] - 2023-08-17

### Changed

- Updated scene navigation and ownership handling for Foundry VTT 11.

## [1.2.0] - 2023-08-12

### Changed

- Updated the module for Foundry VTT 11.

## [1.1.7] - 2022-12-11

### Changed

- Overrode `UserConfig.prototype.getData` to filter the actors available in user configuration.

## [1.1.6] - 2022-11-08

### Fixed

- Corrected scene lookup in the navigation bar.

## [1.1.5] - 2022-10-18

### Removed

- Removed deprecated code.

## [1.1.4] - 2022-10-08

### Fixed

- Fixed Foundry VTT 10 issues and refreshed the sidebar without requiring a page reload.

## [1.1.3] - 2022-09-30

### Fixed

- Corrected the GM highlighting for hidden sidebar tabs.

## [1.1.2] - 2022-09-30

### Fixed

- Applied compatibility fixes for Foundry VTT 10.

## [1.1.1] - 2022-09-21

### Fixed

- Used the manifest ID for the module directory in the release ZIP.

## [1.1.0] - 2022-09-17

### Changed

- Updated the module for Foundry VTT 10.

## [1.0.20] - 2022-07-09

### Changed

- Confirmed compatibility with Monk's Enhanced Journal.

## [1.0.19] - 2022-05-27

### Fixed

- Applied a maintenance fix.

## [1.0.18] - 2022-05-23

### Added

- Integrated Navigation Name.

### Changed

- Migrated the code to TypeScript.

## [1.0.17] - 2022-04-05

### Changed

- Cleaned up the implementation.

## [1.0.16] - 2022-04-04

### Fixed

- Followed up on [issue #2](https://github.com/p4535992/foundryvtt-hidden-entity-links/issues/2).

## [1.0.15] - 2022-04-04

### Fixed

- Addressed [issue #1](https://github.com/p4535992/foundryvtt-hidden-entity-links/issues/1) and [issue #2](https://github.com/p4535992/foundryvtt-hidden-entity-links/issues/2).

## [1.0.14] - 2022-04-03

### Added

- Added support for cards.

### Changed

- Reorganized the implementation.

### Removed

- Dropped support for Foundry VTT 0.8.9.

## [1.0.13] - 2022-03-05

### Added

- Added changelog and conflict information.

## [1.0.12] - 2022-03-01

### Changed

- Switched directory entry and folder context menus to Foundry hooks.

## [1.0.11] - 2022-01-31

### Added

- Added GM-only table rolls based on [Hidden Tables](https://github.com/kandashi/hidden-tables).

## [1.0.10] - 2022-01-21

### Added

- Added soundtrack hiding based on [Hidden Soundtrack](https://github.com/kandashi/Hidden-Soundtracks).

## [1.0.9] - 2022-01-08

### Changed

- Updated the manifest for Foundry VTT 9.

## [1.0.8] - 2021-12-15

### Added

- Integrated [Changelogs & Conflicts](https://github.com/theripper93/libChangelogs) hooks.

## [1.0.7] - 2021-12-12

### Added

- Added permission-based visibility rules, **Show entity** and **Unhide/Unshow entity**.
- Added more settings for customizing visibility.

### Changed

- **Breaking change** — revised the API and reorganized the implementation.

## [1.0.6] - 2021-12-11

### Fixed

- Corrected a document visibility check.

## [1.0.5] - 2021-12-11

### Added

- Added checks for Limited and Owner permissions.

## [1.0.4] - 2021-12-11

### Fixed

- Applied the option to disable CSS to hooks as well as context menus.

## [1.0.3] - 2021-12-11

### Changed

- Updated interface labels.

## [1.0.2] - 2021-12-11

### Fixed

- Corrected `HiddentEntityLinks` to `HiddenEntityLinks`.

## [1.0.1] - 2021-12-11

### Added

- Added sidebar context menu choices and visual markers.

## [1.0.0] - 2021-09-14

### Added

- Released the initial version of Hidden Entity Links.
