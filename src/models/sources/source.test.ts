import { describe, expect, test } from 'bun:test';

import { type Source, sourceSchema } from './source.js';

const NESTED = {
  name: 'sources/github/o/r',
  id: 'src-1',
  source: {
    githubRepo: {
      owner: 'o',
      repo: 'r',
      isPrivate: true,
      defaultBranch: { displayName: 'main' },
      branches: [{ displayName: 'main' }],
    },
  },
};

const TOP_LEVEL = {
  name: 'sources/github/o/r',
  id: 'github/o/r',
  githubRepo: {
    owner: 'o',
    repo: 'r',
    isPrivate: true,
    defaultBranch: { displayName: 'main' },
    branches: [{ displayName: 'main' }],
  },
};

function githubRepoOwner(source: Source): string | undefined {
  return source.source.kind === 'githubRepo'
    ? source.source.githubRepo.owner
    : undefined;
}

describe('source decoding', () => {
  test('decodes the nested source.githubRepo shape', () => {
    const source = sourceSchema.parse(NESTED);
    expect(githubRepoOwner(source)).toBe('o');
    expect(source.id).toBe('src-1');
  });

  test('decodes the top-level githubRepo shape', () => {
    const source = sourceSchema.parse(TOP_LEVEL);
    expect(githubRepoOwner(source)).toBe('o');
    expect(source.id).toBe('github/o/r');
  });

  test('rejects a source carrying both nested and top-level payloads', () => {
    const result = sourceSchema.safeParse({
      ...NESTED,
      githubRepo: TOP_LEVEL.githubRepo,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain('both nested and top-level');
    }
  });

  test('rejects a source with no payload', () => {
    expect(sourceSchema.safeParse({ name: 'sources/github/o/r' }).success).toBe(
      false,
    );
  });

  test('rejects an empty nested oneof', () => {
    const result = sourceSchema.safeParse({
      name: 'sources/github/o/r',
      source: {},
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain(
        'source oneof requires at least one field',
      );
    }
  });

  test('preserves unexpected top-level fields as an unknown payload', () => {
    const source = sourceSchema.parse({
      name: 'sources/github/o/r',
      unexpectedField: 'value',
      anotherField: 42,
    });
    expect(source.source.kind).toBe('unknown');
    if (source.source.kind === 'unknown') {
      expect(source.source.fields).toEqual({
        unexpectedField: 'value',
        anotherField: 42,
      });
    }
  });

  test('rejects a github repo missing its default branch', () => {
    const result = sourceSchema.safeParse({
      name: 'sources/github/o/r',
      source: {
        githubRepo: { owner: 'o', repo: 'r', isPrivate: true, branches: [] },
      },
    });
    expect(result.success).toBe(false);
  });
});
