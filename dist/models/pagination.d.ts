import { z } from 'zod';
/** A validated page size for list operations. */
export type PageSize = number & {
    readonly __brand: 'PageSize';
};
/**
 * Construct a {@link PageSize}.
 *
 * Rejects zero and non-positive integers; values above 100 are coerced to 100
 * to mirror server behavior.
 */
export declare function pageSize(value: number): PageSize;
export declare const sourceListPageSchema: z.ZodObject<{
    sources: z.ZodArray<z.ZodType<import("./sources/source.js").Source, unknown, z.core.$ZodTypeInternals<import("./sources/source.js").Source, unknown>>>;
    nextPageToken: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type SourceListPage = z.infer<typeof sourceListPageSchema>;
export declare const sessionListPageSchema: z.ZodObject<{
    sessions: z.ZodArray<z.ZodObject<{
        name: z.ZodType<import("./branded-string.js").Validated<"SessionName">, unknown, z.core.$ZodTypeInternals<import("./branded-string.js").Validated<"SessionName">, unknown>>;
        prompt: z.ZodType<import("./branded-string.js").Validated<"Prompt">, unknown, z.core.$ZodTypeInternals<import("./branded-string.js").Validated<"Prompt">, unknown>>;
        sourceContext: z.ZodOptional<z.ZodType<import("./sessions/source-context.js").SourceContext, unknown, z.core.$ZodTypeInternals<import("./sessions/source-context.js").SourceContext, unknown>>>;
        id: z.ZodOptional<z.ZodString>;
        title: z.ZodOptional<z.ZodString>;
        requirePlanApproval: z.ZodOptional<z.ZodBoolean>;
        automationMode: z.ZodOptional<z.ZodType<import("./sessions/automation-mode.js").AutomationMode, unknown, z.core.$ZodTypeInternals<import("./sessions/automation-mode.js").AutomationMode, unknown>>>;
        state: z.ZodOptional<z.ZodType<import("./sessions/state.js").SessionState, unknown, z.core.$ZodTypeInternals<import("./sessions/state.js").SessionState, unknown>>>;
        createTime: z.ZodOptional<z.ZodString>;
        updateTime: z.ZodOptional<z.ZodString>;
        url: z.ZodOptional<z.ZodString>;
        outputs: z.ZodDefault<z.ZodArray<z.ZodType<import("./sessions/output.js").SessionOutput, unknown, z.core.$ZodTypeInternals<import("./sessions/output.js").SessionOutput, unknown>>>>;
    }, z.core.$strip>>;
    nextPageToken: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type SessionListPage = z.infer<typeof sessionListPageSchema>;
export declare const activityListPageSchema: z.ZodObject<{
    activities: z.ZodArray<z.ZodType<import("./activities/activity.js").Activity, unknown, z.core.$ZodTypeInternals<import("./activities/activity.js").Activity, unknown>>>;
    nextPageToken: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type ActivityListPage = z.infer<typeof activityListPageSchema>;
