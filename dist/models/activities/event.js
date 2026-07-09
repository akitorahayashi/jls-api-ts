import { z } from 'zod';
export const agentMessagedSchema = z.object({
    agentMessage: z.string(),
});
export const userMessagedSchema = z.object({
    userMessage: z.string(),
});
export const planStepSchema = z.object({
    id: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    index: z.number().optional(),
});
export const planSchema = z.object({
    id: z.string().optional(),
    steps: z.array(planStepSchema).default([]),
    createTime: z.string().optional(),
});
export const planGeneratedSchema = z.object({
    plan: planSchema,
});
export const planApprovedSchema = z.object({
    planId: z.string(),
});
export const progressUpdatedSchema = z.object({
    title: z.string(),
    description: z.string(),
});
export const sessionCompletedSchema = z.object({});
export const sessionFailedSchema = z.object({
    reason: z.string(),
});
