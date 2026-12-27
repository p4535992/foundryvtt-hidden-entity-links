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
3. With no override, the module checks the user's ownership against the configured document filter. Scenes use the navigation filter.

This is a visibility check. It ignores hidden parent folders, hidden tabs and the document type's enable switch. Missing users or unresolved UUIDs can also return `false`. Use Foundry's document permission checks to decide whether to grant access.

## Rendering helpers

`api.hiddenEntityLinks` exposes these methods for integrations that already have the Foundry render arguments. Pass the rendered jQuery element as `html`. Use the directory's world collection for `entities`, for example `game.actors`.

| Method                                                                | Effect                                                                        |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `directoryRenderedHiddenEntityLinks(directory, html, data, entities)` | Process the directory and its folders.                                        |
| `updateFolderHiddenEntityLinks(directory, html, data, entities)`      | Mark hidden folders for GMs and remove those rows for players.                |
| `updateHiddenEntityLinks(document, html, data)`                       | Update the marker for one document.                                           |
| `hideRenderedHiddenEntityLinks(sheet, html, data)`                    | Replace restricted links in rendered sheet content when the option is active. |

The first three methods return promises. The link helper runs synchronously. To change visibility, use the GM context menu.
