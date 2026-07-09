import { z } from 'zod';
/**
 * Base class for every error surfaced by the client and transport.
 *
 * Concrete subclasses distinguish argument/domain validation, decoded API
 * errors, contract violations, and transport failures.
 */
export class ClientError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = new.target.name;
    }
}
/** A domain invariant or argument validation failure raised before any request. */
export class ValidationError extends ClientError {
}
/** AIP-193 error body fields. */
export const apiErrorBodySchema = z.object({
    code: z.number(),
    message: z.string(),
    status: z.string().default(''),
    details: z.array(z.unknown()).default([]),
});
/** AIP-193 structured error envelope. */
export const apiErrorResponseSchema = z.object({
    error: apiErrorBodySchema,
});
/** An API-level error decoded from a non-2xx AIP-193 response body. */
export class ApiError extends ClientError {
    code;
    status;
    details;
    constructor(body, options) {
        super(body.message, options);
        this.code = body.code;
        this.status = body.status;
        this.details = body.details;
    }
    isTooManyRequests() {
        return this.code === 429;
    }
    isQuotaExceeded() {
        if (!this.isTooManyRequests()) {
            return false;
        }
        const message = this.message.toLowerCase();
        return (this.status === 'RESOURCE_EXHAUSTED' ||
            message.includes('quota exceeded') ||
            message.includes('per minute per user'));
    }
}
/**
 * A response body that is not JSON, fails schema decode, or is not a valid
 * AIP-193 envelope on a non-2xx response. Also raised when a 2xx body fails to
 * decode into its owning schema.
 */
export class ApiContractViolationError extends ClientError {
    httpStatus;
    rawBody;
    parseError;
    constructor(httpStatus, rawBody, parseError, options) {
        super(`API contract violation (HTTP ${httpStatus}) - ${parseError}. Body: ${rawBody}`, options);
        this.httpStatus = httpStatus;
        this.rawBody = rawBody;
        this.parseError = parseError;
    }
}
/** A network failure or request timeout. */
export class TransportError extends ClientError {
}
