# web-profile-plugin-installation Specification

## Purpose

Users can install `dsh-copilot-api` in the standard DSH web profile and use the provider with the runtime packages supplied by DSH.

## Requirements

### Requirement: Install without plugin peer dependency issues

The plugin SHALL install in a standard DSH `0.2.2-rc.5` web profile with zero peer dependency issues attributable to `dsh-copilot-api`. DSH SHALL supply the shared runtime packages.

**Source**: Change `fix-dsh-0-2-2-rc-5-plugin-peers`, [Requirement Clarification, Goal / Acceptance and Data / API / Integration Contracts](../../changes/archive/2026-11-28-fix-dsh-0-2-2-rc-5-plugin-peers/clarify.md#clarifying-questions).

#### Scenario: First install in a standard web profile

- **WHEN** a user installs the plugin through `dsh plugin --profile web add` in a fresh DSH `0.2.2-rc.5` home
- **THEN** installation succeeds under the standard profile policies
- **AND** `pnpm peers check` reports zero peer dependency issues attributable to the plugin
- **AND** the profile defers resolution of the shared runtime packages to DSH at startup

#### Scenario: Update an installed plugin with missing peers

- **WHEN** a user updates a standard DSH `0.2.2-rc.5` web profile containing `dsh-copilot-api@0.1.10` to the fixed package through `dsh plugin --profile web add`
- **THEN** the profile resolves the updated package and its peer metadata
- **AND** `pnpm peers check` reports zero peer dependency issues attributable to the plugin

### Requirement: Activate the provider in the web profile

The installed plugin SHALL activate `copilot-api-provider` when the standard web profile starts on DSH `0.2.2-rc.5`.

**Source**: Change `fix-dsh-0-2-2-rc-5-plugin-peers`, [Requirement Clarification, Core Flow / Behavior](../../changes/archive/2026-11-28-fix-dsh-0-2-2-rc-5-plugin-peers/clarify.md#clarifying-questions).

#### Scenario: Start the web profile with the installed plugin

- **WHEN** DSH starts the standard web profile containing the plugin
- **THEN** the composed profile includes `copilot-api-provider` and the provider activates using the host's runtime packages
