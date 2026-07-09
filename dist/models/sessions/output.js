import { z } from 'zod';
import { changeSetSchema } from '../activities/artifact.js';
import { flattenedUnion, variant, } from '../flattened-union.js';
export const pullRequestSchema = z.object({
    url: z.string(),
    title: z.string(),
    description: z.string(),
    baseRef: z.string().optional(),
    headRef: z.string().optional(),
});
export const sessionOutputSchema = flattenedUnion({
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
