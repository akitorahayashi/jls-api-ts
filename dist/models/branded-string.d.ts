import { z } from 'zod';
/** A string value type validated on construction and tagged with a brand. */
export type Validated<Brand extends string> = string & {
    readonly __brand: Brand;
};
/** A validator that returns the normalized value or throws with a message. */
export type Validate = (raw: string) => string;
export interface BrandedString<Brand extends string> {
    /** Construct the value type, throwing {@link ValidationError} on failure. */
    create: (raw: string) => Validated<Brand>;
    /** Decode the value type inside a response schema. */
    schema: z.ZodType<Validated<Brand>>;
}
/**
 * Build a validated, branded string value type from a single {@link Validate}.
 *
 * The constructor surfaces invalid input as {@link ValidationError}; the schema
 * surfaces it as a decode issue so a malformed wire value becomes a contract
 * violation.
 */
export declare function brandedString<Brand extends string>(validate: Validate): BrandedString<Brand>;
