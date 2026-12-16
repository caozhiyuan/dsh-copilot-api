# AGENTS.md

Instructions for AI coding agents working in `dsh-copilot-api`.

## Project Overview

`dsh-copilot-api` is an independent Cordis plugin for DeepSeek Harness (`dsh`) that connects a `copilot-api` gateway to Harness's existing `PiAiAdapter` and `@earendil-works/pi-ai` (`openai-responses` and `anthropic-messages` protocols). It ships both:

- **Host plugin** (`dist/index.js` from `src/index.ts`): registers the `copilot-api` provider adapter, configurable-provider directory, model discovery callback, and live refresh lifecycle under plugin id `copilot-api-provider`.
- **Browser client bundle** (`dist/client.js` from `src/client/index.ts`): registers a compact Models settings card (`settings.models.provider-card`) and a reactive `dsh-resource://copilot-api-models/<settingsNs>` resource.

## Repository Layout

- `src/index.ts` — Cordis plugin entry (`name = "copilot-api-provider"`, `inject = ["llm"]`), credential resolution, registrations, volatile override watching, periodic refresh timer, and disposal.
- `src/config.ts` — Schemastery `Options` / `Config` schemas (with volatile `modelOverrides`) and `connectionOf()` URL/header/credential-ref validation.
- `src/catalog.ts` — `CopilotModelCatalog`: bounded `GET /v1/models` fetching, immutable catalog snapshots, failure caching, deduplicated in-flight refresh, and abort/lifecycle handling.
- `src/models.ts` — Pure gateway `/models` payload parser, protocol-scoped `reasoningEfforts` mapping, and `modelOverrides` merging.
- `src/provider.ts` — `createProfile()` building a public pi-ai `Provider` (lazy `openAIResponsesApi` / `anthropicMessagesApi`) and `CopilotApiAdapter` extending `PiAiAdapter`.
- `src/transport.ts` — `gatewayHeaders()` and `gatewayFetch()` handling auth, reserved headers, `anthropic-beta` merging, Harness attribution headers, and session affinity headers.
- `src/client/index.ts` — Browser Cordis plugin using `React.createElement` (no JSX), bilingual card copy (`en`/`zh`), model resource stream, and slot registration.
- `scripts/build.mjs` — Runs `tsc` for Host JS/declarations + Client declarations, then bundles `src/client/index.ts` with `esbuild` into Harness's `window.__ModuleLoader__.load(...)` CJS factory.
- `cordis.patch.yml` — Bundle patch auto-inserting `{ id: copilot-api-provider, name: dsh-copilot-api }`.
- `locale/{en,zh}.json` — Plugin metadata translations.
- `README*.md`, `docs/*.md`, `docs/zh-CN/*.md` — Bilingual user and developer documentation.
- `tests/` — Local HTTP/SSE fixtures (`fixtures.ts`), streaming helper (`assemble.ts`), proxy stripping (`setup.ts`), shared unit cases (`model-cases.ts`), Bun unit suite (`models.bun.test.ts`), and Vitest integration/browser/build suites (`*.test.ts`).
- `openspec/` — OpenSpec `deep-design` change specs and workflow config.

## Environment & Verification Commands

- **Toolchain**: Node 24 (`engines.node >= 22.13.0`) and Bun (`bun.lock`). Install dependencies with `bun install --frozen-lockfile`.
- **Typecheck (Host + Client, no emit)**:
  ```sh
  bun run typecheck
  ```
- **Build (`dist/` is gitignored and built via `prepack`)**:
  ```sh
  bun run build
  ```
- **Fast Bun unit tests (no Harness checkout required)**:
  ```sh
  bun test tests/models.bun.test.ts
  ```
- **Full Vitest suite (builds `dist/` first, runs v8 coverage with 80% thresholds for lines/functions/statements)**:
  Requires `HARNESS_SOURCE` pointing to a `deepseek-harness` checkout at pinned commit `3c8592f5417a5cb74e52832ac656260f3a3b58ee` (only the profile-composition test helper is aliased in `vitest.config.js`; no Harness install or build is needed). Unset `NODE_USE_ENV_PROXY` if set in your environment.
  ```sh
  # POSIX
  HARNESS_SOURCE=/absolute/path/deepseek-harness env -u NODE_USE_ENV_PROXY bun run test --coverage
  ```
  ```powershell
  # PowerShell (Windows)
  $env:HARNESS_SOURCE = "D:\path\to\deepseek-harness"
  Remove-Item Env:NODE_USE_ENV_PROXY -ErrorAction SilentlyContinue
  bun run test --coverage
  ```

## Architectural Invariants

1. **Public APIs only**: Runtime code in `src/` must never import DeepSeek Harness internals. Reuse `PiAiAdapter` and `@earendil-works/pi-ai` lazy protocol APIs unchanged; keep SSE, tool calling, replay, thinking wire framing, usage, `prompt_cache_key`, `AbortSignal`, and Harness retries delegated to `PiAiAdapter` / pi-ai.
2. **Host vs. Browser boundary**:
   - Host code compiles under `tsconfig.json` (`NodeNext`, `rewriteRelativeImportExtensions: true`). Use explicit `.ts` extensions on relative imports in source; built `dist/*.js` must contain no `.ts` import specifiers.
   - Browser code checks under `tsconfig.client.json` (`Bundler`, `types: ["react"]`) and bundles into `dist/client.js` with `react` as the **only** external runtime dependency. Never pull Host or SDK modules into `src/client/index.ts`, and use `React.createElement` directly (no JSX).
   - Keep `src/client/index.ts` `export const inject` (`["slots", "locale", "resources", "remote", "remote.llm"]`) and `package.json` `dsh.client.inject` accurate for real Cordis sibling-plugin injection.
3. **Optional peer dependencies for profile installs**:
   - Harness-supplied packages (`@deepseek-ai/dsh-credentials`, `@deepseek-ai/dsh-launch-environment`, `@deepseek-ai/dsh-llm`, `@deepseek-ai/dsh-llm-pi-ai`, `@deepseek-ai/schemastery`, `@earendil-works/pi-ai`) must stay in `peerDependencies` with `peerDependenciesMeta.<pkg>.optional: true`, and pinned in `devDependencies` for tests/builds. Never move them to `dependencies` or `optionalDependencies` (verified by `tests/build.test.ts`).
   - Keep `package.json` `name` (`dsh-copilot-api`), `dsh.bundle.patch` (`./cordis.patch.yml`), `cordis.patch.yml`, and `dist/client.js` module loader ID consistent.
4. **Configuration & credential safety**:
   - `apiKey` and `apiKeyEnv` are credential reference names (`role("credential-ref")`, default `GITHUB_COPILOT_API_KEY`), never plaintext secrets. If both are provided, they must match.
   - Never include secrets or custom header values in thrown error messages or logs.
   - `baseURL` defaults to `process.env.COPILOT_API_BASE_URL || "http://localhost:4141"`, normalized to end with `/v1` while retaining deployment prefixes (e.g., `/gateway`). Reject non-HTTP(S) URLs, embedded credentials, query strings, and fragments. For `anthropic-messages`, strip the trailing `/v1` when passing `baseUrl` to pi-ai because the Anthropic SDK appends `/v1/messages`.
   - `modelOverrides` is `.volatile()` and refreshes live without remounting; connection settings remount via Cordis loader.
5. **Catalog & capability mapping**:
   - Publish immutable catalog snapshots: failed refreshes must preserve the last working catalog, warn/notify only once per distinct error message, and cache initial failures so UI reads do not trigger retry storms.
   - Already-prepared calls must keep the catalog generation they captured.
   - Never guess vision or thinking capabilities from model names; map only advertised `input_modalities` and `reasoning_efforts`. For `openai-responses`, enable `off -> "none"` only when `"none"` is explicitly advertised. For `anthropic-messages`, allow only `low`, `medium`, `high`, `xhigh`, `max` (and default `compat.forceAdaptiveThinking` to `reasoning`).
   - Enforce `redirect: "error"` on discovery and inference requests, plus `modelDiscoveryTimeoutMs` and `maxModelResponseBytes` on discovery.
6. **Transport & headers**:
   - `src/transport.ts` only adjusts request headers. Static `headers` merge case-insensitively without overriding reserved headers (`authorization`, `x-api-key`, `anthropic-version`, `content-type`, `accept`, `user-agent`, `host`, `content-length`, `x-deepseek-harness-session-id`, `x-session-affinity`).
   - Merge configured `anthropic-beta` tokens with SDK-required tokens without duplicates.
   - Always apply Harness `attributionHeaders()` (`User-Agent` prevents Claude CLI-specific discovery behavior).
   - On inference requests (never discovery), set both `x-deepseek-harness-session-id` and `x-session-affinity` from `GenerateOptions.sessionId`, while preserving SDK `x-client-request-id`.
7. **Compact browser card**:
   - Keep the Models card minimal: status/count badge, **Refresh models** button, short hint, and alert on error. Do not add a full model table or API-key inputs (Harness owns credential management and the conversation model selector owns model/thinking selection).

## Coding, Testing & Documentation Conventions

- **TypeScript**: Strict mode is enforced (`strict`, `noImplicitOverride`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`). Use `import type` for type-only imports.
- **Minimalism**: Keep modules small, direct, and dependency-free at runtime. Avoid speculative abstractions.
- **Tests**:
  - Use local HTTP/SSE fixtures (`tests/fixtures.ts`) with real Harness and pi-ai—never depend on live upstream accounts or network access.
  - Put shared unit assertions for config/models/headers in `tests/model-cases.ts` so both Bun (`models.bun.test.ts`) and Vitest (`models.test.ts`) execute them.
  - `tests/build.test.ts`, `tests/client.test.ts`, and `tests/loader-composition.test.ts` test both TypeScript source and compiled `dist/` artifacts.
- **Bilingual docs & copy**: When changing user-facing behavior, config, UI copy, or dev workflow, update both English and Chinese files (`README.md` + `README.zh-CN.md`, `docs/*.md` + `docs/zh-CN/*.md`, `locale/en.json` + `locale/zh.json`, and `en`/`zh` in `src/client/index.ts`).
- **Commits & releases**: Follow Conventional Commits (`feat:`, `fix:`, `refactor(client):`, `docs:`, `chore:`). Pushing a `v*` tag triggers `.github/workflows/release.yml` (changelog generation via `changelogithub` and npm OIDC publish).
