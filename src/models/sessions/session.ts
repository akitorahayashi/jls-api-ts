import { z } from 'zod';

import { automationModeSchema } from './automation-mode.js';
import { sessionNameSchema } from './name.js';
import { sessionOutputSchema } from './output.js';
import { promptSchema } from './prompt.js';
import { sourceContextSchema } from './source-context.js';
import { sessionStateSchema } from './state.js';

/**
 * A session resource returned by the Jules API.
 *
 * `sourceContext` is absent for repo-less sessions and may also be absent on
 * historical responses. Unknown top-level fields are ignored.
 */
export const sessionSchema = z.object({
  name: sessionNameSchema,
  prompt: promptSchema,
  sourceContext: sourceContextSchema.optional(),
  id: z.string().optional(),
  title: z.string().optional(),
  requirePlanApproval: z.boolean().optional(),
  automationMode: automationModeSchema.optional(),
  state: sessionStateSchema.optional(),
  createTime: z.string().optional(),
  updateTime: z.string().optional(),
  url: z.string().optional(),
  outputs: z.array(sessionOutputSchema).default([]),
});

export type Session = z.infer<typeof sessionSchema>;
