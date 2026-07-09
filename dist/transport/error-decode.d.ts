import { type ClientError } from '../errors.js';
/**
 * Decode a non-2xx response body as an AIP-193 error.
 *
 * A non-JSON body or one that does not match the AIP-193 envelope is a contract
 * violation, distinct from a structured API error.
 */
export declare function decodeErrorResponse(status: number, body: string): ClientError;
