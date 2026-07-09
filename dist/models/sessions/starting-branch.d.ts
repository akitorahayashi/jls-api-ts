import { type Validated } from '../branded-string.js';
/** A validated starting branch name (non-empty, no whitespace). */
export type StartingBranch = Validated<'StartingBranch'>;
/** Construct a {@link StartingBranch}, throwing when empty or containing whitespace. */
export declare const startingBranch: (raw: string) => Validated<"StartingBranch">;
export declare const startingBranchSchema: import("zod").ZodType<Validated<"StartingBranch">, unknown, import("zod/v4/core").$ZodTypeInternals<Validated<"StartingBranch">, unknown>>;
