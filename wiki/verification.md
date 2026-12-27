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

## Foundry 12 walkthrough

Use a separate world with libWrapper, socketlib and Hidden Entity Links enabled. Sign in as a GM and a player on separate clients. Use disposable documents for scene tests.

1. Give the player **Limited** ownership of a test actor and **Observer** ownership of a second actor. Put both in one folder and link the first from a journal entry the player can read.
2. Enable actor hiding, select **LIMITED** and reload both clients. The player should see only the second actor in the directory. Test the journal link with the player's normal permissions.
3. Use **Show entity** on the first actor, then **Unhide/Unshow entity**. Verify that the player sees the actor and then returns to the filtered view. Use **Hide entity** on the second actor and check the GM marker.
4. Test **Hide this folder** and **Unhide this folder**. Confirm that the document overrides survive. Compare this with the bulk folder actions.
5. Turn on link disguise and raise its minimum permission to **Observer**. The first actor's link should become plain text for the player.
6. Test hidden tabs, soundtrack controls and scene navigation on the player client. Check the [scene ownership warning](configuration.md#scenes-and-navigation) before changing scene visibility.
7. Reload both clients, check the browser console for errors and confirm the saved overrides still apply.

The automated runtime test uses substitutes for Foundry, libWrapper and socketlib. Run this walkthrough on the intended Foundry build before changing the manifest compatibility range.
