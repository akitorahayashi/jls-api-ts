import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../errors.js';
import { pageSize } from './pagination.js';

describe('pageSize', () => {
  test('accepts values in range', () => {
    expect(pageSize(1)).toBe(1 as ReturnType<typeof pageSize>);
    expect(pageSize(50)).toBe(50 as ReturnType<typeof pageSize>);
    expect(pageSize(100)).toBe(100 as ReturnType<typeof pageSize>);
  });

  test('rejects zero and non-positive integers', () => {
    expect(() => pageSize(0)).toThrow(ValidationError);
    expect(() => pageSize(-5)).toThrow(ValidationError);
    expect(() => pageSize(1.5)).toThrow(ValidationError);
  });

  test('coerces values above 100 to 100', () => {
    expect(pageSize(101)).toBe(100 as ReturnType<typeof pageSize>);
    expect(pageSize(1000)).toBe(100 as ReturnType<typeof pageSize>);
  });
});
