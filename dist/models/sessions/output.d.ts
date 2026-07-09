import { z } from 'zod';
import { type ChangeSet } from '../activities/artifact.js';
import { type UnknownVariant } from '../flattened-union.js';
export declare const pullRequestSchema: z.ZodObject<{
    url: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    baseRef: z.ZodOptional<z.ZodString>;
    headRef: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type PullRequest = z.infer<typeof pullRequestSchema>;
/** A session output. Exactly one variant is present per item. */
export type SessionOutput = {
    kind: 'pullRequest';
    pullRequest: PullRequest;
} | {
    kind: 'changeSet';
    changeSet: ChangeSet;
} | UnknownVariant;
export declare const sessionOutputSchema: z.ZodType<SessionOutput, unknown, z.core.$ZodTypeInternals<SessionOutput, unknown>>;
