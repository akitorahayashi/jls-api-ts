import { type Validated } from '../branded-string.js';
/** Validated, trimmed prompt text for session creation and messaging. */
export type Prompt = Validated<'Prompt'>;
/** Construct a {@link Prompt}, throwing when the text is empty after trimming. */
export declare const prompt: (raw: string) => Validated<"Prompt">;
export declare const promptSchema: import("zod").ZodType<Validated<"Prompt">, unknown, import("zod/v4/core").$ZodTypeInternals<Validated<"Prompt">, unknown>>;
