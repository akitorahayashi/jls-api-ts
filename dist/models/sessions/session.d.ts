import { z } from 'zod';
/**
 * A session resource returned by the Jules API.
 *
 * `sourceContext` is absent for repo-less sessions and may also be absent on
 * historical responses. Unknown top-level fields are ignored.
 */
export declare const sessionSchema: z.ZodObject<{
    name: z.ZodType<import("../branded-string.js").Validated<"SessionName">, unknown, z.core.$ZodTypeInternals<import("../branded-string.js").Validated<"SessionName">, unknown>>;
    prompt: z.ZodType<import("../branded-string.js").Validated<"Prompt">, unknown, z.core.$ZodTypeInternals<import("../branded-string.js").Validated<"Prompt">, unknown>>;
    sourceContext: z.ZodOptional<z.ZodType<import("./source-context.js").SourceContext, unknown, z.core.$ZodTypeInternals<import("./source-context.js").SourceContext, unknown>>>;
    id: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    requirePlanApproval: z.ZodOptional<z.ZodBoolean>;
    automationMode: z.ZodOptional<z.ZodType<import("./automation-mode.js").AutomationMode, unknown, z.core.$ZodTypeInternals<import("./automation-mode.js").AutomationMode, unknown>>>;
    state: z.ZodOptional<z.ZodType<import("./state.js").SessionState, unknown, z.core.$ZodTypeInternals<import("./state.js").SessionState, unknown>>>;
    createTime: z.ZodOptional<z.ZodString>;
    updateTime: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    outputs: z.ZodDefault<z.ZodArray<z.ZodType<import("./output.js").SessionOutput, unknown, z.core.$ZodTypeInternals<import("./output.js").SessionOutput, unknown>>>>;
}, z.core.$strip>;
export type Session = z.infer<typeof sessionSchema>;
