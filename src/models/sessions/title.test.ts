import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../../errors.js';
import { title } from './title.js';

describe('title', () => {
  test('trims and keeps valid text', () => {
    expect(title('  Fix bug  ')).toBe('Fix bug' as ReturnType<typeof title>);
    const maxLength = 'a'.repeat(255);
    expect(title(maxLength)).toBe(maxLength as ReturnType<typeof title>);
  });

  test('rejects empty, whitespace-only, and over-length text', () => {
    expect(() => title('')).toThrow(ValidationError);
    expect(() => title('   ')).toThrow(ValidationError);
    expect(() => title('a'.repeat(256))).toThrow(ValidationError);
  });

  test('bounds the title by UTF-8 byte length, not code-unit count', () => {
    // '字' is 3 UTF-8 bytes: 85 code units = 255 bytes (accepted), 86 = 258 (rejected).
    const atLimit = '字'.repeat(85);
    expect(title(atLimit)).toBe(atLimit as ReturnType<typeof title>);
    expect(() => title('字'.repeat(86))).toThrow(ValidationError);
  });
});
