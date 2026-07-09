import { describe, expect, test } from 'bun:test';

import {
  ApiContractViolationError,
  ApiError,
  ClientError,
  TransportError,
  ValidationError,
} from './errors.js';

describe('error hierarchy', () => {
  test('every error is a ClientError with its own name', () => {
    const errors = [
      new ValidationError('bad arg'),
      new ApiError({
        code: 404,
        message: 'nope',
        status: 'NOT_FOUND',
        details: [],
      }),
      new ApiContractViolationError(500, 'boom', 'parse'),
      new TransportError('timeout'),
    ];
    for (const error of errors) {
      expect(error).toBeInstanceOf(ClientError);
      expect(error).toBeInstanceOf(Error);
    }
    expect(errors[0]?.name).toBe('ValidationError');
    expect(errors[1]?.name).toBe('ApiError');
    expect(errors[2]?.name).toBe('ApiContractViolationError');
    expect(errors[3]?.name).toBe('TransportError');
  });

  test('ApiContractViolationError carries status, raw body, and parse error', () => {
    const error = new ApiContractViolationError(
      400,
      'Invalid Response',
      'Parse Error',
    );
    expect(error.httpStatus).toBe(400);
    expect(error.rawBody).toBe('Invalid Response');
    expect(error.parseError).toBe('Parse Error');
    expect(error.message).toBe(
      'API contract violation (HTTP 400) - Parse Error. Body: Invalid Response',
    );
  });
});

describe('ApiError quota detection', () => {
  test('429 with RESOURCE_EXHAUSTED is quota exceeded', () => {
    const error = new ApiError({
      code: 429,
      message: "Quota exceeded for quota metric 'All requests'",
      status: 'RESOURCE_EXHAUSTED',
      details: [],
    });
    expect(error.isTooManyRequests()).toBe(true);
    expect(error.isQuotaExceeded()).toBe(true);
  });

  test('429 with quota wording but other status is quota exceeded', () => {
    const perMinute = new ApiError({
      code: 429,
      message: 'Rate limit: 60 per minute per user',
      status: 'UNKNOWN',
      details: [],
    });
    expect(perMinute.isQuotaExceeded()).toBe(true);
  });

  test('429 without quota status or wording is not quota exceeded', () => {
    const error = new ApiError({
      code: 429,
      message: 'too many requests',
      status: 'UNKNOWN',
      details: [],
    });
    expect(error.isTooManyRequests()).toBe(true);
    expect(error.isQuotaExceeded()).toBe(false);
  });

  test('non-429 is never quota exceeded', () => {
    const error = new ApiError({
      code: 403,
      message: 'quota exceeded',
      status: 'RESOURCE_EXHAUSTED',
      details: [],
    });
    expect(error.isTooManyRequests()).toBe(false);
    expect(error.isQuotaExceeded()).toBe(false);
  });
});
