import { describe, expect, test } from 'bun:test';

import {
  isKnownSessionState,
  SessionState,
  sessionStateSchema,
} from './state.js';

describe('session state (open enum)', () => {
  test('decodes a known state and recognizes it', () => {
    const decoded = sessionStateSchema.parse('IN_PROGRESS');
    expect(decoded).toBe(SessionState.InProgress);
    expect(isKnownSessionState(decoded)).toBe(true);
  });

  test('preserves an unknown state instead of rejecting', () => {
    const decoded = sessionStateSchema.parse('FUTURE_STATE');
    expect(decoded).toBe('FUTURE_STATE');
    expect(isKnownSessionState(decoded)).toBe(false);
  });

  test('rejects a non-string value', () => {
    expect(sessionStateSchema.safeParse(123).success).toBe(false);
  });
});
