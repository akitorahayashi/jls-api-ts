# Contributing

## Scope

This repository owns:

- `src/` — public exports, client, transport, auth, config, models, library errors, and colocated unit tests
- `tests/` — contract conformance, transport integration, and live e2e tests
- `vendor/jls-api-con` — the pinned wire-contract submodule
- `.github/workflows/` — CI automation

## Setup

```sh
bun install
git submodule update --init
```

The `vendor/jls-api-con` submodule provides the fixtures the contract suite decodes and reproduces. CI checkouts set `submodules: true`.

## Testing Policy

- Unit tests live next to source files under `src/` and cover value validation, open-enum and unknown-variant tolerance, union rejection rules, and error classification.
- `tests/contract.test.ts` decodes every response fixture through its owning schema and reproduces every request fixture from the public constructors. An unclassified fixture directory, an empty directory, or an unmapped request scenario fails the suite.
- `tests/transport/` runs integration tests against a local `Bun.serve` mock covering path construction, headers, query parameters, empty-body success, AIP-193 decode, contract-violation classification, and timeout classification.
- `tests/e2e/` ports the live scenarios and is skipped unless `JULES_API_KEY` is set.

## E2E Tests

The live suite reads `JULES_API_KEY` and optionally `JULES_API_BASE_URL`. `JULES_E2E_SOURCE` and `JULES_E2E_STARTING_BRANCH` override the repository the repo-backed scenarios target.

## Workflow

1. Run `bun run fix` before committing.
2. Run `bun run check` to verify lint and types.
3. Run `bun test` to verify behavior.
4. Run `bun run build`, then `bun run publint` and `bun run attw` to verify the published package resolves on Node.js and bundlers.

See [AGENTS.md](AGENTS.md) for architecture and implementation rules.

## Runtime Version

The Bun version is fixed by the `packageManager` field in `package.json`. The supported Node.js range is declared by the `engines` field. Local development and CI use the same versions.
