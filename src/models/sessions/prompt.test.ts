import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../../errors.js';
import { prompt, promptSchema } from './prompt.js';

describe('prompt', () => {
  test('trims and keeps non-empty text', () => {
    expect(prompt('  fix the bug  ')).toBe(
      'fix the bug' as ReturnType<typeof prompt>,
    );
  });

  test('rejects empty and whitespace-only text', () => {
    expect(() => prompt('')).toThrow(ValidationError);
    expect(() => prompt('   ')).toThrow(ValidationError);
  });

  test('schema decodes a valid prompt and rejects an empty one', () => {
    expect(promptSchema.safeParse('fix the bug').success).toBe(true);
    expect(promptSchema.safeParse('').success).toBe(false);
  });
});
