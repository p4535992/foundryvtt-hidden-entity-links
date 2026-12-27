# Releasing Hidden Entity Links

Both GitHub Actions workflows run manually. **Check** validates the selected revision. **Create Release** validates, packages and publishes a release. Publishing a release by hand does not trigger a build.

## Prepare the changelog

1. Keep changes under `## [Unreleased]` in [CHANGELOG.md](../CHANGELOG.md). Group them under **Added**, **Changed**, **Deprecated**, **Removed**, **Fixed** or **Security**.
2. Before release, move the relevant notes under one dated heading such as `## [14.0.1] - 2026-12-27`. Include at least one category with a meaningful bullet. Keep the newest release first.
3. Keep the [source identity](development.md#module-identity) consistent. The requested release version is written into the packaged manifest. The source files are left unchanged.
4. Run the [automated and in-world checks](verification.md).

## Verify a package locally

These commands exercise packaging using the existing **14.0.0** changelog entry. Substitute the intended version for a new release. Use `npm.cmd` in Windows PowerShell.

```sh
npm run release:package -- --tag 14.0.0 --repository p4535992/foundryvtt-hidden-entity-links
npm run verify:package -- --artifacts artifacts --tag 14.0.0 --repository p4535992/foundryvtt-hidden-entity-links
```

Preparation builds in an isolated directory and writes `artifacts/module.json`, `artifacts/module.zip` and two release description sections. The ZIP contains the `hidden-entity-links/` directory. Its manifest must match the attached manifest byte for byte. Local preparation makes no GitHub changes.

## Publish from GitHub Actions

1. Commit the reviewed sources and dated notes to the branch you intend to release.
2. Open **Actions → Create Release → Run workflow** and select that branch, normally `main`.
3. Enter the exact version without a `v` prefix. Choose **stable** for a normal version or **prerelease** for a version such as `14.0.1-rc.1` with its own dated entry.
4. The build job runs the checks and validates the package. The publication job uses the verified artifact from that run, uploads both assets to a draft and checks them before publication.
5. Check the published installation instructions and test the attached manifest in a separate Foundry data directory.

Stable releases use the [latest stable manifest](https://github.com/p4535992/foundryvtt-hidden-entity-links/releases/latest/download/module.json) for updates. A prerelease stays pinned to its own tag. To switch channels, install the desired manifest explicitly.

If validation fails, correct the source or notes and start a new run from the updated branch. A retry uses the original commit. A matching draft created by the workflow can be resumed. Existing published releases are protected against replacement.
