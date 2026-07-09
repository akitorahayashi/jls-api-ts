import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../../errors.js';
import { sessionName, sessionNameSchema } from './name.js';

describe('sessionName', () => {
  test('accepts a single-segment name', () => {
    expect(sessionName('sessions/abc123')).toBe(
      'sessions/abc123' as ReturnType<typeof sessionName>,
    );
  });

  test('rejects a bare id, empty segment, and multi-segment name', () => {
    expect(() => sessionName('abc123')).toThrow(ValidationError);
    expect(() => sessionName('sessions/')).toThrow(ValidationError);
    expect(() => sessionName('')).toThrow(ValidationError);
    expect(() => sessionName('sessions/a/b')).toThrow(ValidationError);
  });

  test('schema rejects an invalid wire value', () => {
    expect(sessionNameSchema.safeParse('sessions/ok').success).toBe(true);
    expect(sessionNameSchema.safeParse('sessions/a/b').success).toBe(false);
    expect(sessionNameSchema.safeParse(42).success).toBe(false);
  });
});
