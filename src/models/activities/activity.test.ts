import { describe, expect, test } from 'bun:test';

import { activitySchema } from './activity.js';

describe('activity decoding', () => {
  test('decodes common fields and a flattened event variant', () => {
    const activity = activitySchema.parse({
      name: 'sessions/s1/activities/a1',
      id: 'a1',
      description: 'Generated a plan',
      createTime: '2025-01-01T00:00:10Z',
      originator: 'agent',
      artifacts: [
        { bashOutput: { command: 'echo ok', output: 'ok', exitCode: 0 } },
      ],
      planGenerated: { plan: { id: 'p1', steps: [] } },
    });
    expect(activity.originator).toBe('agent');
    expect(activity.artifacts[0]?.kind).toBe('bashOutput');
    expect(activity.event.kind).toBe('planGenerated');
  });

  test('decodes a minimal activity with an empty event body', () => {
    const activity = activitySchema.parse({
      name: 'sessions/s1/activities/a1',
      originator: 'system',
      sessionCompleted: {},
    });
    expect(activity.event.kind).toBe('sessionCompleted');
  });

  test('preserves an unknown event variant opaquely', () => {
    const activity = activitySchema.parse({
      name: 'sessions/s1/activities/a1',
      originator: 'system',
      futureEvent: { value: true },
    });
    expect(activity.event.kind).toBe('unknown');
    if (activity.event.kind === 'unknown') {
      expect(activity.event.fields).toHaveProperty('futureEvent');
    }
  });

  test('rejects an activity carrying two known events', () => {
    const result = activitySchema.safeParse({
      name: 'sessions/s1/activities/a1',
      originator: 'system',
      sessionCompleted: {},
      userMessaged: { userMessage: 'hi' },
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain('multiple known variants');
    }
  });

  test('rejects an activity with no event variant', () => {
    const result = activitySchema.safeParse({
      name: 'sessions/s1/activities/a1',
      originator: 'system',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain('no known event variant');
    }
  });

  test('rejects a malformed known event rather than falling back to unknown', () => {
    const result = activitySchema.safeParse({
      name: 'sessions/s1/activities/a1',
      originator: 'user',
      userMessaged: { userMessage: true },
    });
    expect(result.success).toBe(false);
  });

  test('rejects missing required fields', () => {
    expect(
      activitySchema.safeParse({ originator: 'system', sessionCompleted: {} })
        .success,
    ).toBe(false);
    expect(
      activitySchema.safeParse({
        name: 'sessions/s1/activities/a1',
        sessionCompleted: {},
      }).success,
    ).toBe(false);
  });
});
