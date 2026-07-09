import { z } from 'zod';

import {
  flattenedUnion,
  type UnknownVariant,
  variant,
} from '../flattened-union.js';
import { decode, looseObject, optionalDecode } from '../loose-object.js';
import { type SourceName, sourceNameSchema } from '../sources/name.js';

export const gitPatchSchema = z.object({
  unidiffPatch: z.string(),
  baseCommitId: z.string().optional(),
  suggestedCommitMessage: z.string().optional(),
});
export type GitPatch = z.infer<typeof gitPatchSchema>;

export const mediaSchema = z.object({
  data: z.string(),
  mimeType: z.string(),
});
export type Media = z.infer<typeof mediaSchema>;

export const bashOutputSchema = z.object({
  command: z.string(),
  output: z.string(),
  exitCode: z.number(),
});
export type BashOutput = z.infer<typeof bashOutputSchema>;

/** The change union carried by a {@link ChangeSet}, flattened onto `changeSet`. */
export type ChangeSetChanges =
  | { kind: 'gitPatch'; gitPatch: GitPatch }
  | UnknownVariant;

export const changeSetChangesSchema = flattenedUnion<ChangeSetChanges>({
  typeName: 'changeSet',
  variants: [
    variant('gitPatch', gitPatchSchema, (gitPatch) => ({
      kind: 'gitPatch',
      gitPatch,
    })),
  ],
  empty: { kind: 'reject', message: 'changeSet is missing gitPatch' },
  unknown: (fields) => ({ kind: 'unknown', fields }),
});

/** An emitted change set. `source` may be absent or an unusual value on repo-less output. */
export interface ChangeSet {
  source?: SourceName;
  changes: ChangeSetChanges;
}

export const changeSetSchema = looseObject<ChangeSet>((raw, ctx) => {
  const source = optionalDecode(sourceNameSchema, raw.source, ctx, 'source');
  const rest = Object.fromEntries(
    Object.entries(raw).filter(([key]) => key !== 'source'),
  );
  // The change union is flattened directly onto `changeSet`; its issues surface
  // at the change-set level rather than under a nested key.
  const changes = decode(changeSetChangesSchema, rest, ctx);
  return source === undefined ? { changes } : { source, changes };
});

/** An activity artifact. Exactly one variant is present per item. */
export type Artifact =
  | { kind: 'changeSet'; changeSet: ChangeSet }
  | { kind: 'media'; media: Media }
  | { kind: 'bashOutput'; bashOutput: BashOutput }
  | UnknownVariant;

export const artifactSchema = flattenedUnion<Artifact>({
  typeName: 'artifact',
  variants: [
    variant('changeSet', changeSetSchema, (changeSet) => ({
      kind: 'changeSet',
      changeSet,
    })),
    variant('media', mediaSchema, (media) => ({ kind: 'media', media })),
    variant('bashOutput', bashOutputSchema, (bashOutput) => ({
      kind: 'bashOutput',
      bashOutput,
    })),
  ],
  empty: { kind: 'reject', message: 'artifact carries no known variant' },
  unknown: (fields) => ({ kind: 'unknown', fields }),
});
