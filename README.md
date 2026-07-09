# jls

A TypeScript client library for the Jules REST API (v1alpha), developed with Bun and consumable on Node.js >= 20 and Bun. It is the TypeScript counterpart of the `jls` Rust crate (`jls-api-rs`).

The library owns typed API models, one-shot HTTP transport, and library-facing configuration and error surfaces. It does not own an end-user CLI.

## Setup

```sh
bun install
git submodule update --init
```

The wire contract is pinned as the `vendor/jls-api-con` submodule and is required by the contract test suite.

## Usage

```ts
import {
  Client,
  createSessionRequest,
  githubSourceContext,
  prompt,
  sourceName,
  startingBranch,
} from 'jls';

const client = Client.fromEnv(); // reads JULES_API_KEY

// Stream every source, following pagination internally.
for await (const source of client.streamSources()) {
  console.log(source.name);
}

// Create a repo-backed session.
const session = await client.createSession(
  createSessionRequest({
    prompt: prompt('Fix the flaky test'),
    sourceContext: githubSourceContext(
      sourceName('sources/github/owner/repo'),
      startingBranch('main'),
    ),
  }),
);

// Create a repo-less session by omitting the source context.
await client.createSession(
  createSessionRequest({ prompt: prompt('Prototype a standalone script') }),
);
```

`Client` exposes `listSources`, `getSource`, `listSessions`, `getSession`, `createSession`, `sendMessage`, `approvePlan`, `listActivities`, and `getActivity`, plus the `streamSources`, `streamSessions`, and `streamActivities` async iterables. Resource names and text inputs are constructed through validated value types (`sessionName`, `sourceName`, `activityName`, `prompt`, `title`, `startingBranch`, `pageSize`) that throw `ValidationError` on invalid input.

Errors form a hierarchy under `ClientError`: `ValidationError`, `ApiError` (a decoded AIP-193 body with quota detection), `ApiContractViolationError` (a non-JSON or schema-invalid body), and `TransportError` (network failure or timeout).

## Consumption

The package is consumed via a git reference. The built `dist/` is committed so consumers install prebuilt output without a build toolchain; no install-time build runs on the consumer.

- Node.js resolves the `default` condition and loads `dist/index.js` with `dist/index.d.ts` types.
- Bun resolves the `bun` condition and loads the TypeScript source at `src/index.ts` directly.

`zod` v4 is the sole runtime dependency; the transport uses the global `fetch` API.

## Development

```sh
bun run fix      # Biome autofix
bun run check    # Biome lint + tsc --noEmit
bun test         # Unit, contract, and transport tests
bun run build    # Emit dist/ with tsc
```
