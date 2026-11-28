# Proposal

## Why

A standard DSH `0.2.2-rc.5` web profile reports six missing peer dependencies when installing `dsh-copilot-api`. The profile relies on DSH to supply those packages at runtime. [Requirement clarification](clarify.md).

## What Changes

- Make the standard web profile installation complete with no peer dependency issues attributable to `dsh-copilot-api`.
- Verify that the installed provider activates with the shared packages supplied by DSH.

## Capabilities

### New Capabilities

- `web-profile-plugin-installation` covers installing and activating the plugin through the DSH web profile.

### Modified Capabilities

## Impact

- Plugin package metadata, the development lockfile, and package tests.
- Installation verification on DSH `0.2.2-rc.5` and regression testing with the existing DSH `0.2.1-rc.2` baseline.

## Change Log

| Date | Section | Change | Reason/Context |
| --- | --- | --- | --- |
| 2026-11-28 | Web profile installation spec | Clarified when runtime packages are resolved in the first-install scenario. | pnpm checks the package metadata during installation, and DSH resolves the shared packages on startup. |
