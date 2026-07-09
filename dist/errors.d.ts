import { z } from 'zod';
/**
 * Base class for every error surfaced by the client and transport.
 *
 * Concrete subclasses distinguish argument/domain validation, decoded API
 * errors, contract violations, and transport failures.
 */
export declare abstract class ClientError extends Error {
    constructor(message: string, options?: ErrorOptions);
}
/** A domain invariant or argument validation failure raised before any request. */
export declare class ValidationError extends ClientError {
}
/** AIP-193 error body fields. */
export declare const apiErrorBodySchema: z.ZodObject<{
    code: z.ZodNumber;
    message: z.ZodString;
    status: z.ZodDefault<z.ZodString>;
    details: z.ZodDefault<z.ZodArray<z.ZodUnknown>>;
}, z.core.$strip>;
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;
/** AIP-193 structured error envelope. */
export declare const apiErrorResponseSchema: z.ZodObject<{
    error: z.ZodObject<{
        code: z.ZodNumber;
        message: z.ZodString;
        status: z.ZodDefault<z.ZodString>;
        details: z.ZodDefault<z.ZodArray<z.ZodUnknown>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
/** An API-level error decoded from a non-2xx AIP-193 response body. */
export declare class ApiError extends ClientError {
    readonly code: number;
    readonly status: string;
    readonly details: readonly unknown[];
    constructor(body: ApiErrorBody, options?: ErrorOptions);
    isTooManyRequests(): boolean;
    isQuotaExceeded(): boolean;
}
/**
 * A response body that is not JSON, fails schema decode, or is not a valid
 * AIP-193 envelope on a non-2xx response. Also raised when a 2xx body fails to
 * decode into its owning schema.
 */
export declare class ApiContractViolationError extends ClientError {
    readonly httpStatus: number;
    readonly rawBody: string;
    readonly parseError: string;
    constructor(httpStatus: number, rawBody: string, parseError: string, options?: ErrorOptions);
}
/** A network failure or request timeout. */
export declare class TransportError extends ClientError {
}
