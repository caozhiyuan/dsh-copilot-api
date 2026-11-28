# Requirement Clarification

## Request Summary

- Fix the peer dependency warnings from `dsh plugin --profile web add dsh-copilot-api` on DSH `0.2.2-rc.5`.
- Keep `copilot-api-provider` usable through the documented web profile install.

## Source Materials

- The user's installation output and request for English documents.
- The install instructions, published dependency declarations, bundle patch, and test baseline. [README.md](../../../../README.md#install), [package.json](../../../../package.json), [cordis.patch.yml](../../../../cordis.patch.yml), [docs/development.md](../../../../docs/development.md).
- The DSH `0.2.2-rc.5` profile defaults and plugin admission check. [Profile initialization](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/boot/app-boot/src/profile.ts#L165-L174), [Plugin compatibility](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/boot/app-boot/src/plugin-compatibility.ts#L45-L54).
- An isolated Windows reproduction with Node `24.22.1`, DSH `0.2.2-rc.5`, pnpm `11.24.0`, and the published `dsh-copilot-api@0.1.10`.

## PRD Review Findings

- **Gap.** The installation warning omits the package names. `pnpm peers check` reported `@deepseek-ai/dsh-credentials`, `@deepseek-ai/dsh-launch-environment`, `@deepseek-ai/dsh-llm`, `@deepseek-ai/dsh-llm-pi-ai`, `@deepseek-ai/schemastery`, and `@earendil-works/pi-ai` as missing peers of `dsh-copilot-api@0.1.10`.
- **Conflict.** The plugin declares required peers in the profile's dependency graph. DSH creates profiles with `autoInstallPeers: false` and resolves shared packages from its installation during startup. The installed DSH runtime contains all six packages. [Profile initialization](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/boot/app-boot/src/profile.ts#L165-L174).
- **Ambiguity.** The user reported the warning immediately after a successful supply-chain policy check. The isolated install exited with code `0`, and `pnpm peers check` exited with code `1` for the six missing peers.
- **Risk / unverifiable.** `dsh --profile web --dump-config` included `copilot-api-provider`. The short loopback startup probe for the published baseline timed out. [Fixed-package activation checks](review.md#verification).

## Clarifying Questions

- **Goal / Acceptance.** The standard web profile install succeeds, and `pnpm peers check` reports zero issues attributable to the plugin.
- **Scope / Boundaries — Non-blocking.** Which older DSH version should serve as the regression baseline? Use the version exercised by the repository's existing test suite.
- **Core Flow / Behavior.** The fixed package must compose and activate `copilot-api-provider` in the web profile.
- **Data / API / Integration Contracts.** DSH must resolve the shared packages from its installation so the provider uses the same runtime instances as the host.
- **Risk / Rollout / Operations.** Verify the packaged build in an isolated profile with the default DSH and pnpm policies.

## Default Assumptions

- Use a fresh DSH `0.2.2-rc.5` web profile for installation and activation checks. Use the repository's existing DSH `0.2.1-rc.2` test suite for regression coverage.

## Ready For Proposal

Yes
