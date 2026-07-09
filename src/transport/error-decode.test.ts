import { describe, expect, test } from 'bun:test';

import { ApiContractViolationError, ApiError } from '../errors.js';
import { decodeErrorResponse } from './error-decode.js';

describe('decodeErrorResponse', () => {
  test('decodes an AIP-193 error body into ApiError', () => {
    const body = JSON.stringify({
      error: {
        code: 404,
        message: 'Source not found',
        status: 'NOT_FOUND',
        details: [],
      },
    });
    const error = decodeErrorResponse(404, body);
    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.code).toBe(404);
    expect(apiError.status).toBe('NOT_FOUND');
    expect(apiError.message).toBe('Source not found');
  });

  test('a non-JSON body is a contract violation', () => {
    const error = decodeErrorResponse(500, 'Internal Server Error');
    expect(error).toBeInstanceOf(ApiContractViolationError);
    const violation = error as ApiContractViolationError;
    expect(violation.httpStatus).toBe(500);
    expect(violation.rawBody).toBe('Internal Server Error');
  });

  test('an empty body is a contract violation', () => {
    const error = decodeErrorResponse(502, '');
    expect(error).toBeInstanceOf(ApiContractViolationError);
    expect((error as ApiContractViolationError).httpStatus).toBe(502);
  });

  test('valid JSON that is not an AIP-193 envelope is a contract violation', () => {
    const error = decodeErrorResponse(
      400,
      JSON.stringify({ message: 'no error wrapper' }),
    );
    expect(error).toBeInstanceOf(ApiContractViolationError);
  });
});
