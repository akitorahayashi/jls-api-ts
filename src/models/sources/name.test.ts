import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../../errors.js';
import { sourceName } from './name.js';

describe('sourceName', () => {
  test('accepts a multi-segment source name', () => {
    expect(sourceName('sources/github/o/r')).toBe(
      'sources/github/o/r' as ReturnType<typeof sourceName>,
    );
    // A trailing-slash source, observed on repo-less output, is accepted.
    expect(sourceName('sources/github/')).toBe(
      'sources/github/' as ReturnType<typeof sourceName>,
    );
  });

  test('rejects a bare id and empty source', () => {
    expect(() => sourceName('github/owner/repo')).toThrow(ValidationError);
    expect(() => sourceName('sources/')).toThrow(ValidationError);
    expect(() => sourceName('')).toThrow(ValidationError);
  });
});
