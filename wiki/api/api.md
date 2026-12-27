# Hidden Entity Links API

Use the module API after Foundry is ready. This example checks the first selected token's actor for the current user without changing the actor.

```js
const api = game.modules.get("hidden-entity-links")?.api;
const actor = canvas.tokens.controlled[0]?.actor;
if (api && actor) {
    console.log(api.isHidden(actor.uuid, game.user.id));
}
```

## Checking a document

`api.isHidden(documentUuid, userId, evenForGm = false)` returns a boolean. Supply a document UUID and the ID of an existing world user. A GM can pass the ID of a player to check that player's rule.

1. GMs get `false` unless the caller passes `true` for `evenForGm`.
2. An explicit `hidden` flag takes priority. The values `true` and `false` mean **Hide** and **Show**, respectively.
3. Otherwise, each field inherits from the closest applicable folder, then the type (including any ownership filter), then the world. The folder container and navigation have their own rules.

This is a visibility check. Hidden parent folders and tabs are separate. A disabled document type, a compendium document, a missing user or an unresolved UUID returns `false`. Use Foundry's document permission checks to decide whether to grant access.

## Inspecting a player view

`api.explainVisibility(documentUuid, userId)` returns the module decision for a world document or an embedded link. Missing targets, unknown users and compendium documents return `null`. The legacy `isHidden` call remains independent of hidden containers.

- `hidden` describes the entry rule. `blockedBy` identifies a hidden ancestor by UUID. `tabHidden` includes the player’s sidebar and tab rules. `directoryHidden` combines these presentation rules.
- `policy` is the chosen link policy. Use `linkBlocked` to check whether activation is blocked. The existing `link` result keeps the values `allow`, `text` and `mask` for compatibility. Both `text` and `mask` block activation and keep the original label unless **Replace blocked links** is enabled. Foundry still checks the requested action.
- `listSource` and `linkSource` identify the scope that supplied each value. Either may be absent when `managed` is false.

## Restoring the local interface

Use `await api.resetInterface()` to restore the local camera dock and the current GM’s personal controls. World defaults, player exceptions and document rules stay intact. The GM can also press **Ctrl + Alt + U**.

## Rendering helpers

`api.hiddenEntityLinks` exposes these methods for integrations that already have the Foundry render arguments. Pass the native ApplicationV2 `HTMLElement` as `html`. The directory supplies its own world collection.

| Method                                                | Effect                                                                        |
| ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| `directoryRenderedHiddenEntityLinks(directory, html)` | Process the directory and its folders.                                        |
| `updateFolderHiddenEntityLinks(directory, html)`      | Mark hidden folders for GMs and hide those rows for players.                  |
| `updateHiddenEntityLinks(document, html)`             | Update the marker for one document.                                           |
| `hideRenderedHiddenEntityLinks(sheet, html)`          | Replace restricted links in rendered sheet content when the option is active. |

All four helpers run synchronously. Use `await api.renderSpecificSidebarArr("Actor")` to request a local directory refresh. To change visibility, use the GM context menu.
