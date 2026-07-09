import { type Validated } from '../branded-string.js';
/** A validated, trimmed session title. */
export type Title = Validated<'Title'>;
/** Construct a {@link Title}, throwing when empty or too long after trimming. */
export declare const title: (raw: string) => Validated<"Title">;
export declare const titleSchema: import("zod").ZodType<Validated<"Title">, unknown, import("zod/v4/core").$ZodTypeInternals<Validated<"Title">, unknown>>;
