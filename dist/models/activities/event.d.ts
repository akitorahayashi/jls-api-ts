import { z } from 'zod';
export declare const agentMessagedSchema: z.ZodObject<{
    agentMessage: z.ZodString;
}, z.core.$strip>;
export type AgentMessaged = z.infer<typeof agentMessagedSchema>;
export declare const userMessagedSchema: z.ZodObject<{
    userMessage: z.ZodString;
}, z.core.$strip>;
export type UserMessaged = z.infer<typeof userMessagedSchema>;
export declare const planStepSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    index: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export type PlanStep = z.infer<typeof planStepSchema>;
export declare const planSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    steps: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        title: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        index: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>>;
    createTime: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type Plan = z.infer<typeof planSchema>;
export declare const planGeneratedSchema: z.ZodObject<{
    plan: z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        steps: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            title: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            index: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>>>;
        createTime: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
}, z.core.$strip>;
export type PlanGenerated = z.infer<typeof planGeneratedSchema>;
export declare const planApprovedSchema: z.ZodObject<{
    planId: z.ZodString;
}, z.core.$strip>;
export type PlanApproved = z.infer<typeof planApprovedSchema>;
export declare const progressUpdatedSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
}, z.core.$strip>;
export type ProgressUpdated = z.infer<typeof progressUpdatedSchema>;
export declare const sessionCompletedSchema: z.ZodObject<{}, z.core.$strip>;
export type SessionCompleted = z.infer<typeof sessionCompletedSchema>;
export declare const sessionFailedSchema: z.ZodObject<{
    reason: z.ZodString;
}, z.core.$strip>;
export type SessionFailed = z.infer<typeof sessionFailedSchema>;
