import { z } from 'zod';

export const agentMessagedSchema = z.object({
  agentMessage: z.string(),
});
export type AgentMessaged = z.infer<typeof agentMessagedSchema>;

export const userMessagedSchema = z.object({
  userMessage: z.string(),
});
export type UserMessaged = z.infer<typeof userMessagedSchema>;

export const planStepSchema = z.object({
  id: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  index: z.number().optional(),
});
export type PlanStep = z.infer<typeof planStepSchema>;

export const planSchema = z.object({
  id: z.string().optional(),
  steps: z.array(planStepSchema).default([]),
  createTime: z.string().optional(),
});
export type Plan = z.infer<typeof planSchema>;

export const planGeneratedSchema = z.object({
  plan: planSchema,
});
export type PlanGenerated = z.infer<typeof planGeneratedSchema>;

export const planApprovedSchema = z.object({
  planId: z.string(),
});
export type PlanApproved = z.infer<typeof planApprovedSchema>;

export const progressUpdatedSchema = z.object({
  title: z.string(),
  description: z.string(),
});
export type ProgressUpdated = z.infer<typeof progressUpdatedSchema>;

export const sessionCompletedSchema = z.object({});
export type SessionCompleted = z.infer<typeof sessionCompletedSchema>;

export const sessionFailedSchema = z.object({
  reason: z.string(),
});
export type SessionFailed = z.infer<typeof sessionFailedSchema>;
