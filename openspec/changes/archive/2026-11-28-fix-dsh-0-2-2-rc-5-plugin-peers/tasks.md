# Tasks

## 1. Package metadata and regression coverage

- [x] 1.1 Update `package.json` and regenerate `bun.lock` with the six optional peers and their development versions. Verify `bun install --frozen-lockfile` and `bun run typecheck`.
- [x] 1.2 Add the manifest regression case to `tests/build.test.ts` and normalize the test helper importer in `vitest.config.js`. Verify both and the existing DSH `0.2.1-rc.2` baseline with the Bun unit suite and Vitest coverage run. Meet the repository's 80% coverage requirement for changed code.

## 2. DSH `0.2.2-rc.5` installation and activation

- [x] 2.1 Pack the plugin with `npm pack` and install it using `dsh plugin --profile web add` in a fresh isolated home and one containing the published `0.1.10`. Verify both installs with `pnpm peers check` and confirm the profile does not install its own copies of the six shared peers.
- [x] 2.2 Start the standard web profile with the candidate package and verify that DSH activates `copilot-api-provider` using its runtime packages.

## Workflow follow-up

- Record the independent code review in `review.md`.
- Validate the change with `openspec validate --strict`, sync the spec, and archive the change. Verify the spec source links after the move.

## Change Log

| Date | Section | Change | Reason/Context |
| --- | --- | --- | --- |
| 2026-11-28 | 1.2 | Added native path normalization to the Vitest helper alias. | The Windows coverage run needs the same published settings package resolution as CI. |
| 2026-11-28 | 1 and 2 | Completed the implementation and verification tasks. | The coverage checks, fresh install, upgrade, and provider activation passed. |
