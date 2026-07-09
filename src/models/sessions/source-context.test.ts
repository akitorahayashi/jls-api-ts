import { describe, expect, test } from 'bun:test';

import { sourceName } from '../sources/name.js';
import {
  githubRepoContextOf,
  githubSourceContext,
  isRepoLess,
  sourceContextSchema,
} from './source-context.js';
import { startingBranch } from './starting-branch.js';

describe('source context decoding', () => {
  test('ignores an unknown sibling field beside the known variant', () => {
    const context = sourceContextSchema.parse({
      source: 'sources/github/o/r',
      githubRepoContext: { startingBranch: 'main' },
      extraField: 'value',
    });
    expect(context.context.kind).toBe('githubRepoContext');
    expect(
      githubRepoContextOf(context)?.startingBranch as string | undefined,
    ).toBe('main');
  });

  test('decodes an absent context union as repo-less', () => {
    const context = sourceContextSchema.parse({ source: 'sources/github/o/r' });
    expect(context.context.kind).toBe('repoless');
    expect(isRepoLess(context)).toBe(true);
  });

  test('preserves an unknown-only context union opaquely', () => {
    const context = sourceContextSchema.parse({
      source: 'sources/github/o/r',
      unknownContext: { value: 1 },
    });
    expect(context.context.kind).toBe('unknown');
    expect(githubRepoContextOf(context)).toBeUndefined();
  });
});

describe('githubSourceContext', () => {
  test('builds a repo-backed context', () => {
    const context = githubSourceContext(
      sourceName('sources/github/o/r'),
      startingBranch('main'),
    );
    expect(isRepoLess(context)).toBe(false);
    expect(
      githubRepoContextOf(context)?.startingBranch as string | undefined,
    ).toBe('main');
  });
});
