import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../../errors.js';
import { startingBranch, startingBranchSchema } from './starting-branch.js';

describe('startingBranch', () => {
  test('accepts a slash-bearing branch name', () => {
    expect(startingBranch('main')).toBe(
      'main' as ReturnType<typeof startingBranch>,
    );
    expect(startingBranch('feature/new-stuff')).toBe(
      'feature/new-stuff' as ReturnType<typeof startingBranch>,
    );
  });

  test('rejects empty and whitespace-containing names', () => {
    expect(() => startingBranch('')).toThrow(ValidationError);
    expect(() => startingBranch('   ')).toThrow(ValidationError);
    expect(() => startingBranch('main branch')).toThrow(ValidationError);
  });

  test('schema rejects a whitespace-containing wire value', () => {
    expect(startingBranchSchema.safeParse('main').success).toBe(true);
    expect(startingBranchSchema.safeParse('main branch').success).toBe(false);
  });

  test('matches the Unicode White_Space set for internal characters', () => {
    // U+0085 (NEL) is White_Space and is rejected; U+FEFF (ZWNBSP) is not.
    const nel = `ab${String.fromCharCode(0x85)}cd`;
    const zwnbsp = `ab${String.fromCharCode(0xfeff)}cd`;
    expect(() => startingBranch(nel)).toThrow(ValidationError);
    expect(startingBranch(zwnbsp)).toBe(
      zwnbsp as ReturnType<typeof startingBranch>,
    );
  });
});
