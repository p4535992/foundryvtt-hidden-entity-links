# Configuring visibility

As a GM, open **Configure Settings → Hidden Entity Links → Edit visibility**. Pick a document type, select **Enable rules for this document type** and save. You can also right-click a world document or folder and choose **Visibility and links**. The first time you enable a type, the change applies to its entire directory.

[Open the Foundry 14 screenshot gallery](screenshots.md) · [Watch the tutorials](tutorials.md)

## Defaults and exceptions

On the **Module** screen, **On** and **Off** show which types use the rules. Select a type to browse its folders and entries. Choose **Type defaults** to return to its settings.

For a common case, start with **Secret**, **Link only** or **Standard**. The highlighted button shows the pair of local choices. Editing one of the two controls can clear the highlight. The right column shows which rules will apply to the selected player after saving.

Set the directory and link choices independently. Each choice uses the nearest explicit rule, starting with the individual document, then the innermost folder, its parents, the document type and the world default. **Inherit** removes that local choice. At the world level **Foundry** leaves the directory alone. By default **Auto** blocks references to hidden entries.

- **Directory** controls a row. **Show** can keep an entry visible to a player only if Foundry already lists it. A type's ownership filter applies when that type inherits its directory rule, before falling back to the world default.
- **Include subfolders** extends a folder rule to nested entries. New documents automatically use the rule. Moving a document changes which folder rules apply and preserves its own choices. The summary counts the documents in scope, including exceptions.
- **Hide the folder and everything inside** hides the entire path, including rows explicitly marked **Show**. To allow visible exceptions, keep the folder visible and use **Hide** for its entries. A hidden sidebar tab also removes the path through that tab. Tab switches are independent of link policy.
- **Player rules** shows the directory and link rules for the selected player and document, where each rule comes from and the player's ownership level. Foundry determines which views the player can open.
- **Clear local rules** resets the choices at the current scope. Save to apply, or use **Discard**. The separate world reset preserves folder and document flags.

| Quick choice  | Directory | Standard content links                                                        |
| ------------- | --------- | ----------------------------------------------------------------------------- |
| **Secret**    | Hide      | Block activation. The title stays visible by default.                         |
| **Link only** | Hide      | Keep an active reference subject to native access and any configured minimum. |
| **Standard**  | Show      | Keep the normal link where access allows.                                     |

## Links and player access

**Auto** blocks links to hidden destinations, including documents inside hidden folders. **Block** prevents opening via a link even when the entry is visible. **Active** allows the normal Foundry action subject to access checks. A link to an individual journal page uses the parent journal rules and checks access to the page itself.

By default players still see the original title, icons, tooltips and styles. The module checks the action when the player uses a link and leaves its HTML intact. Use a neutral label when a title could reveal a spoiler. The yellow lock in the GM sidebar indicates a blocked link.

Open **Edit visibility → Module** to adjust link handling across the world. The editor uses the same saved settings as previous versions. Changes take effect for players when you choose **Save rules**. **Discard** cancels the draft. **Clear local rules** clears the directory and link choices and leaves the world switches in place.

- **Replace blocked links** makes **Text only** and **Mask** available immediately in the editor. **Text only** keeps the original title as plain text. **Mask** shows a neutral label. Switching replacement off restores the original links and their styling, with activation still subject to the rules.
- **Block inaccessible links** applies the access threshold even to types whose directory rules are off. Choose **Limited**, **Observer** or **Owner** under **Minimum ownership for links**. The default is **Limited**. The editor shows the player's actual access separately. The threshold never changes ownership.

To reproduce the old inaccessible-link behavior, enable both switches and keep **Auto**. A link blocked by the access threshold becomes plain text. A **Secret** rule still masks its title. Selecting **Text only** explicitly blocks the link even for players who meet the threshold.

[See the link settings](images/v14/link-options.png)

The main window checks clicks and drag actions before they reach the standard Foundry handler. If **libWrapper** is active, the module also checks calls to `_onClickDocumentLink` on managed document classes and journal pages. The **activateNote** hook checks map notes. Custom handlers that open a sheet directly can bypass these checks.

Rendered Foundry content links are covered in journals, chat, sheet descriptions and roll results, including dynamically added standard anchors in the main window. Changes apply to open views. A blocked link also prevents the normal map note activation for that journal or page. The icon, its label and unrelated map objects stay in place. Use safe names for visible notes.

> [!IMPORTANT]
> This module changes presentation. It never writes native ownership, scene navigation or journal text. A user with permission may still access the original via a token, a macro, a UUID, another module or a sheet already open. Raw text, editor source, custom actions and compendium indexes are outside the world link rules. Detached windows only receive the document method check when libWrapper is active. Use Foundry permissions to protect sensitive material. Disabling the module and reloading restores native behavior. Saved module settings and flags are inert while disabled.

## GM sidebar markers

Check **GM sidebar** in the right column of the editor. It previews the draft, while the actual sidebar shows saved choices. The preview also works in a world without a player account.

![The GM’s journal sidebar with Secret and Link only entries](images/v14/gm-sidebar.png)

| Marker                                                   | Meaning                                                                                                               |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Yellow and black stripes with a lock                     | **Secret** hides the entry and blocks the link.                                                                       |
| Turquoise stripes in the opposite direction with a chain | **Link only** hides the entry and retains the native access check.                                                    |
| Blue check                                               | An explicit **Show** choice, as in **Standard**. Foundry still controls access.                                       |
| Purple broken link, letter or crossed eye                | A link is blocked. Replacement mode distinguishes **Text only** from **Mask**. Check directory visibility separately. |

The marker reflects rules that apply independently of a player's ownership. To check a specific user's filters and access, use **Player rules**. In **Module → GM sidebar**, enable **Compact markers** to keep just an icon and a colored edge. **Mark inherited rules** adds an indicator to entries that follow inherited defaults.

[![Apply a folder rule, then make an exception](images/v14/folder-rules.gif)](videos/v14/folder-rules.webm)

## Quick commands

The legacy menu remains available in managed directories. **Hide entity** and **Show entity** change only the directory choice. **Clear visibility override** makes it inherit again. A separate link choice survives.

**Hide this folder** and **Unhide this folder** affect the container. The older **Hide entries**, **Show entries** and **Clear entry overrides** commands write the directory override of every direct document in the folder, including existing exceptions. They leave nested entries and link choices alone. Choose the folder editor to preserve exceptions and cover future documents.

## Permission filters

For actors, items, journal entries, roll tables and cards, choose a filter for each enabled directory. The rule uses the current player's ownership of each document. A manual override wins.

The table uses the historical filter labels. The new editor spells out which levels each choice includes.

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

Enable the **Scenes** document type in the editor to use **Hide entity** and **Show entity** in the Scenes directory. Enable **Apply visibility to scene navigation** to apply those overrides to the navigation bar too. The GM keeps the scene controls. Players see only the entries their Foundry permissions and the module rules allow.

On the GM's navigation bar, yellow and black means the scene is absent from every player's bar. Red and black means only some players see it. Blue and black marks an explicit **Show** rule when everyone can see the entry. A scene that follows normal Foundry visibility keeps its usual appearance. These colors describe the bar. The directory badge describes the document and its links.

Hover over a scene name to see who is missing the entry and why. Clicking a yellow or red scene also shows a Foundry notification to the GM and continues the normal scene change. The editor's **In navigation** line checks one player's profile, the scene rules and Foundry's own navigation conditions. The active scene and the scene a player is viewing can appear even when their usual navigation entry would be unavailable.

**Link only** keeps a normal link available subject to Foundry access and the configured link minimum. **Secret** blocks the link and optionally masks it. A blocked link to a scene explains why without giving away the scene name. Neither choice intercepts a direct scene change, a GM pulling a player to a scene or a macro opening a sheet directly. Foundry determines what a scene link opens, which can include a linked journal.

In **Scenes → Type defaults**, **Hide in navigation for** filters navigation entries by ownership. **Use navigation name for** selects who sees the alternate name. Leave this filter unset to preserve the normal player label. Outside the selected levels, players see the real scene name. Use safe names if the title might reveal a spoiler.

[See the scene filters](images/v14/scene-filters.png)

Version 14 changes only the display. Earlier versions could disable navigation or set default ownership to **None**. The module cannot infer the former values. Review each affected scene before inviting players.

## Sidebars

Open **Configure Settings → Hidden Entity Links → Edit visibility → Module → Interface** as a GM. Pick **All players** to set defaults, including for future players. Existing tab preferences carry over.

Each sidebar, tab and button has two states, **Visible** and **Hidden**. Hiding the Journal tab removes that route to the directory. A link to a journal still follows its document rule and Foundry permissions. Use **Secret**, **Link only** or **Standard** on the document itself.

1. Choose **Left** for scene controls. Hide **Select Targets** or an entire group. Choose **Right** for tabs and directory actions. Hiding the Journal sort button leaves sorting in other tabs available.
2. Select a player under **Configure for**. Click the eye to override an inherited choice. Use the small reset arrow beside that item to follow the default again. A hidden container takes priority. Showing it restores the choices inside.
3. Open [**Summary**](screenshots.md#player-interface) to see hidden and allowed controls for that player. Select a section there to edit it. **Rules active** switches the player to **Exempt**, temporarily suspending shared and individual UI rules. It leaves document and link rules in effect.
4. **Save rules** applies edits across profiles to connected clients. **Discard** drops the draft. **Reset profile** only clears the selected profile, including rules for controls currently absent.

The editor queries connected players for their available controls. The shared list combines their responses. Use the refresh button after loading a new tool. For offline players the editor estimates availability using Foundry roles and known GM restrictions. Actual controls can depend on the scene, token, permissions and installed modules.

### Reading GM stripes

| GM marker        | Meaning on the live interface                |
| ---------------- | -------------------------------------------- |
| Yellow and black | Hidden from all players or reserved for GMs  |
| Blue and black   | Explicitly shown with no player hiding it    |
| Red and black    | Hidden for some players and shown for others |

The red stripes summarize differences between players. Each player still has one on/off switch. In an individual profile the eye and the text beneath the label show that player's choice and its source. Ordinary visible buttons keep their own style. A visible rule can only reveal what Foundry already provides.

In **My UI (GM)**, the shield and **GM only** label identify controls that Foundry or a module already reserves for GMs. Select a group such as [Stairway Controls](images/v14/interface-personal.png) to inspect its tools. These rows have no visibility switch and are omitted from player profiles. The editor ignores older personal settings that hid these controls.

### Panels and macro slots

Under **Interface**, choose scene navigation, the toolbelt, the right sidebar, the player list, the audio and video dock, the token HUD, or notifications. Errors have a separate switch and stay visible by default. **Macro hotbar** includes auto-hide on idle, its control buttons and 50 numbered slots across five pages. Hover over the exposed edge or focus the bar to reveal it.

**My UI (GM)** controls the current GM client separately. If you hide the settings tab or the sidebar, press **Ctrl + Alt + U** to restore your own interface. Any user can hide their own audio and video dock in module settings.

### Optional modules

| Module           | Where to look                                                |
| ---------------- | ------------------------------------------------------------ |
| Stairways        | **My UI (GM) → Left**. Its editing tools are GM-only.        |
| Dice So Nice!    | **Right**. Choose the dice tab.                              |
| Token Action HUD | **Interface**. The rule applies when the panel opens.        |
| Boss Bar         | **Interface**. The rule also applies to bars rendered later. |
| Carolingian UI   | **Interface → Scene navigation** controls its arrows.        |

With Carolingian UI, use **Expand navigation** to hide just the toggle or **Entire section** to hide the whole bar, including its detached controls. **Scene list** also controls the left and right scrolling arrows. If you previously hid the toggle under **Additional buttons**, that choice carries over to **Expand navigation** while Carolingian UI is active.

When Hidden Entity Links hides the active tab, it selects the first visible and enabled tab in the current order. For example, if Carolingian UI hides Chat and you hide Actors, the next available tab opens. If no tab is available, the hidden panel stays closed.

Foundry control groups, scene tools and sidebar tabs are discovered by name. Other controls in the interface columns appear under **Additional buttons** when identifiable. Buttons with indistinguishable identifiers can share a rule. The editor skips chat messages, document rows and journal contents.

Hiding UI keeps native ownership and access intact. Keyboard shortcuts, macros and other paths can remain available. Disable the module and reload to restore the Foundry interface.

[Left controls](images/v14/sidebar-left.png) · [Right controls](images/v14/sidebar-right.png) · [GM and player views](screenshots.md#individual-sidebar-buttons)

## Links, tabs and soundtracks

Manage links in [the visibility editor](#links-and-player-access). The following settings remain under **Configure Settings → Hidden Entity Links**.

- **Hide soundtrack details** hides [track names and playback controls](images/hidden-soundtrack.png) while leaving global volume controls available.
- **Character selection folder** limits the choices in user configuration. The current character stays selected. Choose **All actor folders** to remove the folder restriction.
- **Log startup details** applies to the current client. The reset dialog restores module world settings while preserving document overrides.

## Troubleshooting

If a rule appears to have no effect, check the directory switch, any explicit override and the player's Foundry permissions. An explicit Show cannot grant access. Check hidden parent folders and tabs separately. If two modules manage the same interface, retry with just Hidden Entity Links active in a test world. See [the manifest](../src/module.json) for declared conflicts.
