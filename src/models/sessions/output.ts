import { z } from 'zod';

import { type ChangeSet, changeSetSchema } from '../activities/artifact.js';
import {
  flattenedUnion,
  type UnknownVariant,
  variant,
} from '../flattened-union.js';

export const pullRequestSchema = z.object({
  url: z.string(),
  title: z.string(),
  description: z.string(),
  baseRef: z.string().optional(),
  headRef: z.string().optional(),
});
export type PullRequest = z.infer<typeof pullRequestSchema>;

/** A session output. Exactly one variant is present per item. */
export type SessionOutput =
  | { kind: 'pullRequest'; pullRequest: PullRequest }
  | { kind: 'changeSet'; changeSet: ChangeSet }
  | UnknownVariant;

export const sessionOutputSchema = flattenedUnion<SessionOutput>({
  typeName: 'session output',
  variants: [
    variant('pullRequest', pullRequestSchema, (pullRequest) => ({
      kind: 'pullRequest',
      pullRequest,
    })),
    variant('changeSet', changeSetSchema, (changeSet) => ({
      kind: 'changeSet',
      changeSet,
    })),
  ],
  empty: {
    kind: 'reject',
    message: 'session output carries neither pullRequest nor changeSet',
  },
  unknown: (fields) => ({ kind: 'unknown', fields }),
});
