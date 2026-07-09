import { describe, expect, test } from 'bun:test';

import { ValidationError } from '../../errors.js';
import { activityName } from './name.js';

describe('activityName', () => {
  test('accepts a fully qualified activity name', () => {
    expect(activityName('sessions/s1/activities/a1')).toBe(
      'sessions/s1/activities/a1' as ReturnType<typeof activityName>,
    );
  });

  test('rejects missing prefix, missing segment, empty segments, and trailing segments', () => {
    expect(() => activityName('s1/activities/a1')).toThrow(ValidationError);
    expect(() => activityName('sessions/s1')).toThrow(ValidationError);
    expect(() => activityName('sessions//activities/a1')).toThrow(
      ValidationError,
    );
    expect(() => activityName('sessions/s1/activities/')).toThrow(
      ValidationError,
    );
    expect(() => activityName('sessions/s1/activities/a1/extra')).toThrow(
      ValidationError,
    );
  });
});
