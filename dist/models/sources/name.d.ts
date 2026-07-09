import { type Validated } from '../branded-string.js';
/**
 * A validated source resource name (`sources/...`).
 *
 * The source portion may contain slashes (for example `sources/github/owner/repo`).
 */
export type SourceName = Validated<'SourceName'>;
/** Construct a {@link SourceName}, throwing on an invalid resource name. */
export declare const sourceName: (raw: string) => Validated<"SourceName">;
export declare const sourceNameSchema: import("zod").ZodType<Validated<"SourceName">, unknown, import("zod/v4/core").$ZodTypeInternals<Validated<"SourceName">, unknown>>;
