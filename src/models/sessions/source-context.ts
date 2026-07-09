import { z } from 'zod';

import {
  flattenedUnion,
  type UnknownVariant,
  variant,
} from '../flattened-union.js';
import { decode, looseObject, optionalDecode } from '../loose-object.js';
import { type SourceName, sourceNameSchema } from '../sources/name.js';
import {
  type StartingBranch,
  startingBranchSchema,
} from './starting-branch.js';

export const gitHubRepoContextSchema = z.object({
  startingBranch: startingBranchSchema,
});
export type GitHubRepoContext = z.infer<typeof gitHubRepoContextSchema>;

/**
 * The context union carried by a {@link SourceContext}.
 *
 * A repo-backed session carries `githubRepoContext`; a repo-less session omits
 * it (decoded as the `repoless` variant).
 */
export type SourceContextDetail =
  | { kind: 'githubRepoContext'; githubRepoContext: GitHubRepoContext }
  | { kind: 'repoless' }
  | UnknownVariant;

export const sourceContextDetailSchema = flattenedUnion<SourceContextDetail>({
  typeName: 'sourceContext.context',
  variants: [
    variant(
      'githubRepoContext',
      gitHubRepoContextSchema,
      (githubRepoContext) => ({
        kind: 'githubRepoContext',
        githubRepoContext,
      }),
    ),
  ],
  empty: { kind: 'accept', value: () => ({ kind: 'repoless' }) },
  unknown: (fields) => ({ kind: 'unknown', fields }),
});

/** Source context for a session. `context` distinguishes repo-backed from repo-less. */
export interface SourceContext {
  source: SourceName;
  environmentVariablesEnabled?: boolean;
  context: SourceContextDetail;
}

const OWN_KEYS = ['source', 'environmentVariablesEnabled'];

export const sourceContextSchema = looseObject<SourceContext>((raw, ctx) => {
  const source = decode(sourceNameSchema, raw.source, ctx, 'source');
  const environmentVariablesEnabled = optionalDecode(
    z.boolean(),
    raw.environmentVariablesEnabled,
    ctx,
    'environmentVariablesEnabled',
  );
  const rest = Object.fromEntries(
    Object.entries(raw).filter(([key]) => !OWN_KEYS.includes(key)),
  );
  const context = decode(sourceContextDetailSchema, rest, ctx);

  const result: SourceContext = { source, context };
  if (environmentVariablesEnabled !== undefined) {
    result.environmentVariablesEnabled = environmentVariablesEnabled;
  }
  return result;
});

/** Build a repo-backed source context for a create request. */
export function githubSourceContext(
  source: SourceName,
  branch: StartingBranch,
): SourceContext {
  return {
    source,
    context: {
      kind: 'githubRepoContext',
      githubRepoContext: { startingBranch: branch },
    },
  };
}

/** Whether a source context is repo-less (no GitHub repo context present). */
export function isRepoLess(context: SourceContext): boolean {
  return context.context.kind === 'repoless';
}

/** The GitHub repo context, when the source context is repo-backed. */
export function githubRepoContextOf(
  context: SourceContext,
): GitHubRepoContext | undefined {
  return context.context.kind === 'githubRepoContext'
    ? context.context.githubRepoContext
    : undefined;
}

/** Serialize a source context into its wire body shape for a create request. */
export function sourceContextToWire(
  context: SourceContext,
): Record<string, unknown> {
  const wire: Record<string, unknown> = { source: context.source };
  if (context.context.kind === 'githubRepoContext') {
    wire.githubRepoContext = {
      startingBranch: context.context.githubRepoContext.startingBranch,
    };
  } else if (context.context.kind === 'unknown') {
    Object.assign(wire, context.context.fields);
  }
  return wire;
}
