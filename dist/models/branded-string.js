import { z } from 'zod';
import { ValidationError } from '../errors.js';
/**
 * Build a validated, branded string value type from a single {@link Validate}.
 *
 * The constructor surfaces invalid input as {@link ValidationError}; the schema
 * surfaces it as a decode issue so a malformed wire value becomes a contract
 * violation.
 */
export function brandedString(validate) {
    const create = (raw) => {
        try {
            return validate(raw);
        }
        catch (error) {
            throw new ValidationError(error.message);
        }
    };
    const schema = z.string().transform((raw, ctx) => {
        try {
            return validate(raw);
        }
        catch (error) {
            ctx.addIssue({ code: 'custom', message: error.message });
            return z.NEVER;
        }
    });
    return { create, schema };
}
