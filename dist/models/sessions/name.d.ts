import { type Validated } from '../branded-string.js';
/** A validated session resource name (`sessions/<id>`). */
export type SessionName = Validated<'SessionName'>;
/** Construct a {@link SessionName}, throwing on an invalid resource name. */
export declare const sessionName: (raw: string) => Validated<"SessionName">;
export declare const sessionNameSchema: import("zod").ZodType<Validated<"SessionName">, unknown, import("zod/v4/core").$ZodTypeInternals<Validated<"SessionName">, unknown>>;
