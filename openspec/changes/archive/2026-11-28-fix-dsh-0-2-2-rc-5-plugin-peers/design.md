# System Design

## 1 Background

DSH owns the runtime packages shared by the web profile and its plugins. pnpm resolves the profile's local install graph. A peer declaration describes the versions a consumer can supply, and `peerDependenciesMeta.optional` allows the profile's graph to omit that package. The fix applies to the six runtime peers used by `dsh-copilot-api`.

## 2 Related Documents

- [Requirement clarification](clarify.md), [proposal](proposal.md), and [web profile installation spec](specs/web-profile-plugin-installation/spec.md).
- DSH creates profiles with `autoInstallPeers: false` and provides shared runtime packages at startup. [DSH profile initialization](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/boot/app-boot/src/profile.ts#L165-L174).
- pnpm handles absence and version mismatches for optional peers. [pnpm package metadata](https://pnpm.io/package_json#peerdependenciesmetaoptional).
- API documents are N/A. The change is confined to package dependency metadata and install verification.

## 3 Requirement Analysis

| Scenario | Design coverage |
| --- | --- |
| First install in a standard web profile | pnpm reads optional peer metadata from the packaged plugin. |
| Update an installed plugin with missing peers | The DSH add command replaces the published dependency with the candidate package and resolves its current metadata. |
| Start the web profile with the installed plugin | DSH composes `cordis.patch.yml` and resolves the provider's imports from the host installation. |

`src/index.ts` registers the provider through the host LLM service. Its imports and those in `src/config.ts` and `src/provider.ts` require the packages declared in `package.json`. A copy in the profile's local tree can shadow the host runtime package. The existing DSH `0.2.1-rc.2` suite supplies a regression baseline for repository development.

## 4 System Design

- Keep the six package names and their version constraints in `peerDependencies`. Mark each entry optional for package managers via `peerDependenciesMeta` so the standard DSH profile can rely on the host-provided copy. pnpm can still diagnose a conflicting version when the profile supplies a peer itself.
- Use the existing `engines.dsh` check for host admission. DSH `0.2.2-rc.5` evaluates this range with prerelease support. [DSH plugin compatibility check](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/boot/app-boot/src/plugin-compatibility.ts#L45-L54).
- The user adds the package through the standard profile command. pnpm checks its metadata and writes the profile lockfile. On startup, DSH reads the bundle patch and loads the provider with its shared runtime packages.
- API, database, and deployment design are N/A for the package metadata change. Installation uses the standard DSH and pnpm policies.

## 5 Coding Design

| File | Change |
| --- | --- |
| `package.json` | Declare the six shared peers optional at install time. Keep locally imported runtime packages available as development dependencies at the existing baseline versions. |
| `bun.lock` | Regenerate the development lockfile with Bun and verify a frozen install. |
| `tests/build.test.ts` | Assert that the required host packages retain peer ranges and optional metadata in the plugin manifest. |
| `vitest.config.js` | Normalize the importer path before matching the Harness test helper so the published settings package resolves on Windows. |

Run the Bun unit tests and the Vitest build, provider, browser, and loader suites with coverage. Test the packaged tarball with `dsh plugin --profile web add` in clean and existing isolated DSH `0.2.2-rc.5` homes. In each home, check the peer diagnostics and the absence of plugin-installed copies of the shared runtime packages. Boot the resulting web profile and verify that DSH activates the provider.

## 6 Release Plan

The package update uses the standard DSH install path. A rollback can reinstall the previous package and restores its previous peer diagnostics. Data migration is N/A because the install changes dependency metadata. Acceptance requires clean peer checks for both install paths, provider activation on `0.2.2-rc.5`, and passing coverage and regression checks on the pinned development baseline.

## Change Log

| Date | Section | Change | Reason/Context |
| --- | --- | --- | --- |
| 2026-11-28 | Coding Design | Added Windows path normalization for the Harness test helper. | The coverage run resolved the helper's source import because the importer used forward slashes and `profileHelper` used Windows separators. |
