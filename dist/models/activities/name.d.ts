import { type Validated } from '../branded-string.js';
/** A validated activity resource name (`sessions/<sid>/activities/<aid>`). */
export type ActivityName = Validated<'ActivityName'>;
/** Construct an {@link ActivityName}, throwing on an invalid resource name. */
export declare const activityName: (raw: string) => Validated<"ActivityName">;
export declare const activityNameSchema: import("zod").ZodType<Validated<"ActivityName">, unknown, import("zod/v4/core").$ZodTypeInternals<Validated<"ActivityName">, unknown>>;
