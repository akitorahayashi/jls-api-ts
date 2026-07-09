# AGENTS.md

## Directory Structure

```text
src/
  index.ts               Public export boundary
  client.ts              Client: nine operations plus pagination iteration
  config.ts              ClientConfig, DEFAULT_BASE_URL, DEFAULT_TIMEOUT_MS
  errors.ts              ClientError hierarchy, AIP-193 body schema, quota detection
  auth/                  JULES_API_KEY loading behind an EnvProvider seam
  transport/             fetch transport, path construction, AIP-193 error decode
  models/
    flattened-union.ts   Shared exactly-one-variant classification
    loose-object.ts      Open-object field decoding with issue propagation
    branded-string.ts    Validated string value-type factory
    pagination.ts        PageSize, list page schemas
    sessions/            Session, CreateSessionRequest wire mapping, value types, enums
    sources/             Source, GitHubRepo, SourceName
    activities/          Activity, event union, Artifact, ChangeSet
tests/
  contract.test.ts       Fixture conformance against vendor/jls-api-con
  transport/             Integration tests against a local Bun.serve mock
  e2e/                   Live API scenarios, env-gated by JULES_API_KEY
vendor/jls-api-con       Pinned contract submodule
dist/                    Built ESM and type declarations (build output)
```

## Architecture

### Public API

`src/index.ts` owns the export surface: `Client`, model types inferred from schemas, value-type constructors, the error classes, `ClientConfig`, and defaults. Response schemas and wire-mapping functions stay internal and are reached by tests through module paths.

### Models

Models are hand-written zod schemas; contract drift is detected by the fixture conformance suite and typecheck rather than OpenAPI codegen. Object schemas are open (unknown fields ignored). Open enums (`SessionState`, `AutomationMode`) preserve unknown server values. Flattened unions classify exactly one known discriminator over unknown siblings, reject two known discriminators, and preserve unknown-only content as an opaque variant.

### Transport

`transport/` is the only network boundary. `baseUrl` excludes the `/v1alpha` prefix, which the transport appends; a baseUrl already ending in `/v1alpha` is rejected. Resource names are inserted verbatim so `sources/**` slashes stay literal. Non-2xx bodies decode as AIP-193 into `ApiError` or otherwise into `ApiContractViolationError`; a 2xx body that fails schema decode is also a contract violation.

### Auth

`auth/` is the only module that reads the environment. `loadApiKey` reads `JULES_API_KEY` behind an `EnvProvider` seam; a missing or empty value is a `ValidationError`.

## Distribution

The package is developed with Bun and consumed on Node.js and Bun via a git reference. `tsc` emits ESM and `.d.ts` to `dist/` from `tsconfig.build.json`. The built `dist/` is committed so a git-reference consumer installs prebuilt output without running a build; `run-package-checks` rebuilds `dist/` and fails when the committed output has drifted.

The `exports` map resolves per runtime: `default` to `dist/index.js` with `dist/index.d.ts` types, and `bun` to `src/index.ts`.

`zod` v4 is the sole runtime dependency. `@types/node` supplies the global `fetch`, `URL`, and `AbortSignal` types for the `tsconfig.build.json` typecheck.

## Development Commands

```sh
bun run fix          # Biome autofix
bun run check        # Biome lint + tsc --noEmit
bun test             # Unit, contract, and transport tests
bun run build        # Emit dist/ with tsc
bun run publint      # Lint the published package surface
bun run attw         # Validate exports and type resolution across Node.js and bundlers
```

## Development Guidelines

- `bun run fix` runs before `bun run check`.
- Relative imports within `src/` use explicit `.js` extensions so `tsc` emits Node-resolvable ESM.
- Unit tests live next to source files under `src/` and cover value validation, tolerance, and rejection rules.
- Integration tests live under `tests/`: contract conformance, the Bun.serve transport suite, and the env-gated live e2e scenarios.
- Feature modules stay runtime-independent: only `auth/` reads the environment, only `transport/` touches the network.
- The `vendor/jls-api-con` submodule is the authority for wire structure; schemas neither widen nor narrow the contract beyond the stated forward-compatibility obligations.

## Documentation Rules

Documentation is written in a declarative style describing the current state of the system. Imperative or changelog-style descriptions are not used.
