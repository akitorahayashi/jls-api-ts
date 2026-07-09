import { describe, expect, test } from 'bun:test';

import { AutomationMode } from './automation-mode.js';
import { type Session, sessionSchema } from './session.js';
import { SessionState } from './state.js';

function parse(json: unknown): Session {
  return sessionSchema.parse(json);
}

describe('session decoding', () => {
  test('decodes a full repo-backed session', () => {
    const session = parse({
      name: 'sessions/abc123',
      prompt: 'Fix the bug',
      sourceContext: {
        source: 'sources/github/o/r',
        environmentVariablesEnabled: true,
        githubRepoContext: { startingBranch: 'main' },
      },
      state: 'IN_PROGRESS',
      automationMode: 'AUTO_CREATE_PR',
      outputs: [
        {
          pullRequest: {
            url: 'https://github.com/o/r/pull/1',
            title: 'Fix bug',
            description: 'Applies fix',
            baseRef: 'main',
            headRef: 'fix-bug',
          },
        },
      ],
    });
    expect(session.name as string).toBe('sessions/abc123');
    expect(session.state).toBe(SessionState.InProgress);
    expect(session.automationMode).toBe(AutomationMode.AutoCreatePr);
    expect(session.sourceContext?.environmentVariablesEnabled).toBe(true);
    expect(session.sourceContext?.context.kind).toBe('githubRepoContext');
    expect(session.outputs[0]?.kind).toBe('pullRequest');
  });

  test('ignores unknown top-level fields', () => {
    const session = parse({
      name: 'sessions/abc',
      prompt: 'Fix bug',
      newApiField: 42,
    });
    expect(session.name as string).toBe('sessions/abc');
    expect('newApiField' in session).toBe(false);
  });

  test('preserves an unknown automation mode', () => {
    const session = parse({
      name: 'sessions/abc',
      prompt: 'Fix bug',
      automationMode: 'FUTURE_UNKNOWN_MODE',
    });
    expect(session.automationMode).toBe('FUTURE_UNKNOWN_MODE');
  });

  test('preserves an unknown session output variant opaquely', () => {
    const session = parse({
      name: 'sessions/abc',
      prompt: 'Fix bug',
      outputs: [{ futureOutput: { value: 1 } }],
    });
    const output = session.outputs[0];
    expect(output?.kind).toBe('unknown');
    if (output?.kind === 'unknown') {
      expect(output.fields).toHaveProperty('futureOutput');
    }
  });

  test('rejects a session output carrying both known variants', () => {
    const result = sessionSchema.safeParse({
      name: 'sessions/abc',
      prompt: 'Fix bug',
      outputs: [
        {
          pullRequest: { url: 'u', title: 't', description: 'd' },
          changeSet: { gitPatch: { unidiffPatch: 'p' } },
        },
      ],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain('multiple known variants');
    }
  });

  test('rejects an empty session output', () => {
    const result = sessionSchema.safeParse({
      name: 'sessions/abc',
      prompt: 'Fix bug',
      outputs: [{}],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain(
        'neither pullRequest nor changeSet',
      );
    }
  });

  test('rejects a pull request missing a required field', () => {
    const result = sessionSchema.safeParse({
      name: 'sessions/abc',
      prompt: 'Fix bug',
      outputs: [{ pullRequest: { url: 'u', title: 't', baseRef: 'main' } }],
    });
    expect(result.success).toBe(false);
  });

  test('rejects a missing required prompt', () => {
    expect(sessionSchema.safeParse({ name: 'sessions/abc' }).success).toBe(
      false,
    );
  });

  test('tolerates a session without source context (repo-less)', () => {
    const session = parse({
      name: 'sessions/repoless-1',
      prompt: 'Prototype a script',
    });
    expect(session.sourceContext).toBeUndefined();
  });

  test('decodes a present source context without github as repo-less', () => {
    const session = parse({
      name: 'sessions/repoless-2',
      prompt: 'Generate an example file',
      sourceContext: { source: 'sources/github/o/r' },
    });
    expect(session.sourceContext?.context.kind).toBe('repoless');
  });

  test('decodes a change set output alongside a pull request', () => {
    const session = parse({
      name: 'sessions/live-1',
      prompt: 'Fix bug',
      outputs: [
        {
          changeSet: {
            source: 'sources/github/o/r',
            gitPatch: {
              unidiffPatch: '@@ -1 +1 @@\n-old\n+new\n',
              baseCommitId: 'abc123',
            },
          },
        },
        {
          pullRequest: {
            url: 'https://github.com/o/r/pull/1',
            title: 'Fix bug',
            description: 'Applies fix',
          },
        },
      ],
    });
    const changeSet = session.outputs[0];
    expect(changeSet?.kind).toBe('changeSet');
    if (changeSet?.kind === 'changeSet') {
      expect(changeSet.changeSet.changes.kind).toBe('gitPatch');
    }
    expect(session.outputs[1]?.kind).toBe('pullRequest');
  });
});
