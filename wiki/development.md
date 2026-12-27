# Development

Hidden Entity Links uses JavaScript ES modules, Sass and Vite. The build tools come from the [JavaScript module template](https://github.com/p4535992/foundryvtt-module-template/tree/1292b7d9f6fead06de96a2bff86fb58a23d70830). The module targets Foundry VTT 14. It uses native directory menus, ApplicationV2 and document update hooks.

## Local setup

Use Node.js **24.24.0** from [.nvmrc](../.nvmrc) and **npm 11.21.3** from [package.json](../package.json). Clone outside the Foundry data directory. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

The first command installs the locked dependencies. In a local Git clone it also enables the Prettier pre-commit hook unless a custom hook path is configured. If an earlier installation still points to the retired Husky directory, check `git config --get core.hooksPath` and switch that local setting with `git config --local core.hooksPath .githooks`. The second builds `dist/hidden-entity-links/`. If you have an older flat `dist/` directory, keep the old output separate from the new module directory.

1. Copy [foundryconfig.example.json](../foundryconfig.example.json) to `foundryconfig.json`. This local file is ignored by Git.
2. Point `dataPath` at the **Data** directory containing `modules/`. Set `foundryUrl` and `vitePort` for the local proxy. For the optional launcher, configure the Foundry 14 profile with the installed Node entry point or a desktop `executable`. You can set a separate `executable` for the Foundry server.
3. Run `npm run link` to link the build into `Data/modules/hidden-entity-links`. On Windows this creates a junction. The command refuses to overwrite a real installation. Use a separate test data directory if the module is already installed.
4. Launch Foundry normally or run `npm run foundry -- --version 14` with a configured profile. Enable Hidden Entity Links in a test world.

In Windows PowerShell, use `npm.cmd` for commands with a `--` argument separator so the options reach the Node script.

## Development commands

| Command          | Purpose                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `npm run dev`    | Build once with source maps.                                                                      |
| `npm run watch`  | Rebuild on changes. Reload Foundry after changes.                                                 |
| `npm run hot`    | Start the local Vite proxy for a running Foundry server. The default is `http://127.0.0.1:30001`. |
| `npm run build`  | Build an installable production module.                                                           |
| `npm run clean`  | Clean managed output and preserve development compendiums.                                        |
| `npm run format` | Format the project with Prettier.                                                                 |
| `npm run check`  | Run the [automated verification steps](verification.md#automated-checks).                         |
| `npm run docs`   | Generate the local TypeDoc reference in `.generated/reference/`.                                  |

See the [build tools reference](../build/README.md) for the other commands. The module currently has no compendium packs.

## Project layout

| Path                                       | Purpose                                                              |
| ------------------------------------------ | -------------------------------------------------------------------- |
| `src/module.json`                          | Foundry manifest with compatibility, dependencies and resource paths |
| `src/module.js`                            | Stylesheet import, lifecycle hooks and connected client updates      |
| `src/scripts/api.js`                       | Document visibility checks and sidebar refreshes                     |
| `src/scripts/hidden-entity-links.js`       | Rendered directory, folder and sheet changes                         |
| `src/scripts/hidden-entity-link-models.js` | Document types, sidebar tabs and stored filter values                |
| `src/scripts/settings.js`                  | World settings, client diagnostics and reset dialog                  |
| `src/scripts/context-menus.js`             | Native commands for single entries and folders                       |
| `src/scripts/visibility.js`                | Ownership filters, override precedence and UUID resolution           |
| `src/styles/module.scss`                   | Sass compiled to `styles/module.css` using the injected `$module-id` |
| `src/scripts/controls.js`                  | Scene controls, sidebar tabs and supported actions                   |
| `src/scripts/controls-panel.js`            | Profile editor, summary and shared draft                             |
| `src/scripts/control-rules.js`             | UI inheritance, exemptions and aggregate GM stripes                  |
| `src/scripts/control-catalog.js`           | GM queries for available player controls and offline estimates       |
| `src/scripts/interface-areas.js`           | Fixed panels, hotbar slots and optional module selectors             |
| `src/scripts/panel.js`                     | GM editor with a per-player rule summary                             |
| `src/scripts/links.js`                     | Live content links and map note activation                           |
| `src/lang/en.json`, `src/lang/it.json`     | English and Italian translations                                     |
| `build/` and `tests/`                      | Development scripts and Node test suites                             |
| `wiki/` and `wiki/images/`                 | Versioned guides and screenshots                                     |

Use lowercase names with hyphens between words for source files. Keep relative JavaScript imports explicit, including the `.js` extension. Avoid spaces in asset names. The installed module contains runtime files only. Repository guides, source maps and build utilities stay out of the release ZIP.

## Module identity

Keep the ID, title and version in [the manifest](../src/module.json) and [the exported constants](../src/scripts/constants.js) synchronized. The package name and version must also agree. Refresh `package-lock.json` with `npm install --package-lock-only` after a metadata change. Keep the module ID stable so existing world settings and document flags remain accessible.

Each `src/lang/*.json` file has a single root key, `hidden-entity-links`. Nest the existing segments below it. For example, the **Hide entity** label resolves as `hidden-entity-links.label.hide-entity`.

## README guidelines

Write the [README](../README.md) in English for GMs and players. Include supported Foundry versions, required modules, a working installation link, an example, support, credits and license information. Keep build commands, file conventions and release instructions in the wiki. Record actual releases in [CHANGELOG.md](../CHANGELOG.md).

## Tracking template updates

`npm run upstream:check -- --offline` validates the baseline in [upstream.json](../upstream.json). Run `npm run upstream:check` to compare the tracked build and workflow files with the template's `main` branch through GitHub. Review differences before importing them. Update the recorded upstream Git blob IDs and action pins only for revisions you reviewed. Keep module-specific tests and the Foundry 14 runtime intact.
