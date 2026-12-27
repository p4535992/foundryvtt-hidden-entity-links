# Verification

## Automated checks

After [local setup](development.md#local-setup), run `npm run check`. The manual **Check** workflow uses the same command.

| Check                                    | What it verifies                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run lint`                           | ESLint rules, module identity, JSON and translation roots                                            |
| `npm run format:check`                   | Prettier formatting                                                                                  |
| `npm run types:check`                    | Generated JavaScript declarations and the strict API consumer                                        |
| `npm run docs:check`                     | TypeDoc generation with warnings treated as errors                                                   |
| `npm test`                               | Build tools, visibility rules in the compiled module, workflows, packaging and simulated publication |
| `npm run build` and `npm run check:dist` | Production files and resource paths in the manifest                                                  |

Use `npm run check:workflows` for a quick local check of the GitHub Actions files. The [release guide](releasing.md) covers ZIP verification.

## Foundry 14 walkthrough

Use a separate world with only Hidden Entity Links enabled. Sign in as a GM and a player on separate clients. Use disposable documents for scene tests.

1. Give the player **Limited** ownership of a test actor and **Observer** ownership of a second actor. Put both in one folder and link the first from a journal entry the player can read.
2. In **Edit visibility → Actors**, enable the rules and choose **Limited and below**. The first actor should disappear and the journal link should keep its title and styling. Clicking it should leave the target closed.
3. Use **Show entity** on the first actor, then **Clear visibility override**. Verify that the player sees the actor and then returns to the filtered view. Use **Hide entity** on the second actor and check the GM marker.
4. Test **Hide this folder** and **Unhide this folder**. Confirm that the document overrides survive. Compare this with the bulk folder actions.
5. Set the first actor’s link to **Active**. In **Edit visibility → Module**, enable **Block inaccessible links**, set **Minimum ownership for links** to **Observer** and save. The first actor's link should be blocked. Enable **Replace blocked links**. Check **Discard** first, then repeat and save. Verify that the restricted link becomes plain text. Disable it, save and confirm the original link returns.
6. Under **Module → Interface**, hide one tool, one entire group, the active tab and one directory action. Check the GM stripes and the player's fallback tab. Switch canvas groups and refresh the directory. Test **Reset profile**, save and check both clients. Test soundtrack controls and scene navigation on the player client. Compare the [scene settings](configuration.md#scenes-and-navigation) before and after each command. Ownership, navigation and names should stay identical.
7. Check a connected player's **Summary**, override one tab, hide one macro slot and switch to **Exempt**. Hide the Journal tab with a readable **Standard** entry. Check that the tab disappears and its direct link still opens. Test late toolbar additions and optional HUDs with the corresponding modules enabled. Confirm that **Stairway Controls** appears only in **My UI (GM)** with yellow stripes, a shield and no visibility switches. Opening the group should leave the draft unchanged. Hide another control such as Journal Notes, save, then restore it with **Ctrl + Alt + U**.
8. Hide folder entries recursively. Check an existing exception and a new document in a subfolder. Confirm that blocked references also prevent opening from player chat.
9. Use a journal with an individual Observer grant, one readable page and one restricted page. Disable the module and reload the player. Verify the directory and link return, the restricted page stays private and both journal and page ownership remain unchanged. Re-enable the module.
10. Reload both clients, check the browser console for errors and confirm the saved overrides still apply.

The Node test loads the built module with a simulated Foundry environment. The separate Foundry laboratory runs Playwright with two real sessions. Its Hidden Entity Links scenarios live under `foundryvtt-lab/scenarios/modules/hidden-entity-links/common/`. They create temporary documents and restore the settings they change. Use a disposable world and check the report for page errors.
