import { z } from 'zod';
import { type UnknownVariant } from '../flattened-union.js';
import { type SourceName } from '../sources/name.js';
export declare const gitPatchSchema: z.ZodObject<{
    unidiffPatch: z.ZodString;
    baseCommitId: z.ZodOptional<z.ZodString>;
    suggestedCommitMessage: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type GitPatch = z.infer<typeof gitPatchSchema>;
export declare const mediaSchema: z.ZodObject<{
    data: z.ZodString;
    mimeType: z.ZodString;
}, z.core.$strip>;
export type Media = z.infer<typeof mediaSchema>;
export declare const bashOutputSchema: z.ZodObject<{
    command: z.ZodString;
    output: z.ZodString;
    exitCode: z.ZodNumber;
}, z.core.$strip>;
export type BashOutput = z.infer<typeof bashOutputSchema>;
/** The change union carried by a {@link ChangeSet}, flattened onto `changeSet`. */
export type ChangeSetChanges = {
    kind: 'gitPatch';
    gitPatch: GitPatch;
} | UnknownVariant;
export declare const changeSetChangesSchema: z.ZodType<ChangeSetChanges, unknown, z.core.$ZodTypeInternals<ChangeSetChanges, unknown>>;
/** An emitted change set. `source` may be absent or an unusual value on repo-less output. */
export interface ChangeSet {
    source?: SourceName;
    changes: ChangeSetChanges;
}
export declare const changeSetSchema: z.ZodType<ChangeSet, unknown, z.core.$ZodTypeInternals<ChangeSet, unknown>>;
/** An activity artifact. Exactly one variant is present per item. */
export type Artifact = {
    kind: 'changeSet';
    changeSet: ChangeSet;
} | {
    kind: 'media';
    media: Media;
} | {
    kind: 'bashOutput';
    bashOutput: BashOutput;
} | UnknownVariant;
export declare const artifactSchema: z.ZodType<Artifact, unknown, z.core.$ZodTypeInternals<Artifact, unknown>>;
