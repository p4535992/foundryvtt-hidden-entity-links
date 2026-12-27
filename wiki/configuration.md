# Configuring visibility

As a GM, open **Configure Settings → Hidden Entity Links**. Enable hiding for each document type you want to manage. Save and reload when Foundry asks. The document switches, sidebar tab switches and permission filters start off.

## Documents and folders

Right-click an entry in an enabled directory. The menu offers the actions available for its current state.

| Action                   | Effect for players                                         | GM marker                                                  |
| ------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------- |
| **Hide entity**          | Hides the row even if the player owns the document.        | [Yellow stripes](images/hide-actor.png)                    |
| **Show entity**          | Shows the row even if the permission filter would hide it. | [Blue stripes](images/show-actor.png)                      |
| **Unhide/Unshow entity** | Clears the override and restores the permission rule.      | [Optional orange stripes](images/clear-actor-override.png) |

**Hide this folder** hides the folder in the player directory. **Unhide this folder** restores it with its previous document overrides. The **all entities** actions change the individual documents directly in that folder. They do not recurse into subfolders.

![Bulk actions on an actor folder](images/actor-folder-menu.png)

The **Disable the background** setting replaces stripes with a small symbol. The **Add css style** option also marks entries without an override. Disabling right-click commands leaves existing overrides in place.

See sample GM views for [actors](images/actor-directory.png), [items](images/item-directory.png), [journal entries](images/journal-directory.png) and [roll tables](images/roll-table-directory.png). These screenshots come from earlier releases, so wording and icons may vary.

## Permission filters

For actors, items, journal entries, roll tables and cards, choose a filter for each enabled directory. The rule uses the current player's ownership of each document. A manual override wins.

![Actor permission dropdown](images/permission-menu.png)

In this [GM view](images/permissions-gm.png), four actors are named after the player's ownership level. Each link below shows what that player sees with no manual overrides.

| Filter            | Ownership levels hidden     | Example player view                                          |
| ----------------- | --------------------------- | ------------------------------------------------------------ |
| **–**             | None filtered by the module | [All four rows](images/permissions-default.png)              |
| **NONE**          | None                        | [Limited, Observer, Owner](images/permissions-none.png)      |
| **LIMITED**       | None and Limited            | [Observer and Owner](images/permissions-limited.png)         |
| **OBSERVER**      | None, Limited and Observer  | [Owner only](images/permissions-observer.png)                |
| **OWNER**         | All levels                  | [Empty directory](images/permissions-owner.png)              |
| **ONLY LIMITED**  | Limited only                | [None, Observer, Owner](images/permissions-only-limited.png) |
| **ONLY OBSERVER** | Observer only               | [None, Limited, Owner](images/permissions-only-observer.png) |

For a merchant, choose **ONLY LIMITED** if you want to hide just that ownership level. Use **LIMITED** to include documents with no ownership as well. The optional [Permission Viewer](https://github.com/League-of-Foundry-Developers/fvtt-module-permission-viewer) can help you inspect ownership.

## Scenes and navigation

Enable scene hiding to use [Hide entity](images/hide-scene.png) and [Show entity](images/show-scene.png) in the Scenes directory. The GM sees a [marker on hidden scenes](images/hidden-scene-marker.png).

> [!WARNING]
> With **Scenes on navigation bar** enabled, hiding an individual scene turns off navigation and sets its default ownership to **None**. Showing it turns navigation back on. Check and restore the previous ownership manually if needed.

Use **Navigation Bar Minimum Permission** and **Navigation Name Maximum Permission** to control which players see navigation and scene names. Set a spoiler-free navigation name and check it while connected as a player. A scene name can appear during loading.

## Links, tabs and soundtracks

- **Disguise unreachable links** replaces restricted links in journals, journal pages, actors and items with their visible text for players. By default, a resolved world document requires at least **Limited** ownership for a clickable link. You can change this threshold separately. Choose neutral link text to avoid revealing spoilers.
- **Hidden … Directory** settings hide entire [sidebar tabs](images/sidebar-tabs.jpg) for players. Keep Settings available so players can adjust their client preferences.
- **Soundtracks** hides [track names and playback controls](images/hidden-soundtrack.png) from players.
- **Enable debugging** applies to the current client. **Reset settings to default** clears stored module world settings after confirmation. Document flags remain in place.

## Known limitations in version 12.0.0

- **Specific folder actors on player list** remains in the settings, but the actor selection filter is inactive in this version.
- **Hidden Actors Directory** currently targets the Items tab. To hide selected actors use the actor document rules.
- **Show entity** on a single item refreshes the directory without saving a Show override. Use **Unhide/Unshow entity** to restore the normal permission rule.
- The module can hide roll table entries. The old GM-only roll option moved to Better Rolltables in version 1.2.4.

The manifest lists potential conflicts with Disguise Unreachable Links, Hidden Tables, Hidden Soundtracks, Navbar Tweaks, Navigation Name and Hide Sidebar Tabs. If an option behaves unexpectedly, retry with just Hidden Entity Links and its two required dependencies in a test world.
