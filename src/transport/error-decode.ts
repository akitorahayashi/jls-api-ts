import {
  ApiContractViolationError,
  ApiError,
  apiErrorResponseSchema,
  type ClientError,
} from '../errors.js';

/**
 * Decode a non-2xx response body as an AIP-193 error.
 *
 * A non-JSON body or one that does not match the AIP-193 envelope is a contract
 * violation, distinct from a structured API error.
 */
export function decodeErrorResponse(status: number, body: string): ClientError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch (error) {
    return new ApiContractViolationError(
      status,
      body,
      `JSON parse: ${(error as Error).message}`,
    );
  }

  const result = apiErrorResponseSchema.safeParse(parsed);
  if (!result.success) {
    return new ApiContractViolationError(status, body, result.error.message);
  }
  return new ApiError(result.data.error);
}
