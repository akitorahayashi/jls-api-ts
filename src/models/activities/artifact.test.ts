import { describe, expect, test } from 'bun:test';

import { artifactSchema, changeSetSchema } from './artifact.js';

describe('artifact decoding', () => {
  test('decodes a change set with a flattened git patch', () => {
    const artifact = artifactSchema.parse({
      changeSet: {
        source: 'sources/github/o/r',
        gitPatch: { unidiffPatch: '@@ -1 +1 @@', baseCommitId: 'abc123' },
      },
    });
    expect(artifact.kind).toBe('changeSet');
    if (artifact.kind === 'changeSet') {
      expect(artifact.changeSet.source as string | undefined).toBe(
        'sources/github/o/r',
      );
      expect(artifact.changeSet.changes.kind).toBe('gitPatch');
    }
  });

  test('decodes media and bash output variants', () => {
    const media = artifactSchema.parse({
      media: { data: 'aGk=', mimeType: 'image/png' },
    });
    expect(media.kind).toBe('media');
    const bash = artifactSchema.parse({
      bashOutput: { command: 'echo ok', output: 'ok', exitCode: 0 },
    });
    expect(bash.kind).toBe('bashOutput');
  });

  test('preserves an unknown artifact variant opaquely', () => {
    const artifact = artifactSchema.parse({ futureArtifact: { value: 1 } });
    expect(artifact.kind).toBe('unknown');
  });

  test('rejects an artifact carrying no known variant', () => {
    const result = artifactSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain(
        'artifact carries no known variant',
      );
    }
  });
});

describe('change set decoding', () => {
  test('accepts a change set without a source', () => {
    const changeSet = changeSetSchema.parse({
      gitPatch: { unidiffPatch: 'diff', suggestedCommitMessage: 'Apply fix' },
    });
    expect(changeSet.source).toBeUndefined();
    expect(changeSet.changes.kind).toBe('gitPatch');
  });

  test('rejects a change set missing gitPatch', () => {
    const result = changeSetSchema.safeParse({ source: 'sources/github/o/r' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain('changeSet is missing gitPatch');
    }
  });

  test('preserves an unknown change union opaquely', () => {
    const changeSet = changeSetSchema.parse({ futureChange: { value: 1 } });
    expect(changeSet.changes.kind).toBe('unknown');
  });
});
