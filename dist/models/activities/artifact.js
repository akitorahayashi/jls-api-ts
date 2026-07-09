import { z } from 'zod';
import { flattenedUnion, variant, } from '../flattened-union.js';
import { decode, looseObject, optionalDecode } from '../loose-object.js';
import { sourceNameSchema } from '../sources/name.js';
export const gitPatchSchema = z.object({
    unidiffPatch: z.string(),
    baseCommitId: z.string().optional(),
    suggestedCommitMessage: z.string().optional(),
});
export const mediaSchema = z.object({
    data: z.string(),
    mimeType: z.string(),
});
export const bashOutputSchema = z.object({
    command: z.string(),
    output: z.string(),
    exitCode: z.number(),
});
export const changeSetChangesSchema = flattenedUnion({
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
export const changeSetSchema = looseObject((raw, ctx) => {
    const source = optionalDecode(sourceNameSchema, raw.source, ctx, 'source');
    const rest = Object.fromEntries(Object.entries(raw).filter(([key]) => key !== 'source'));
    // The change union is flattened directly onto `changeSet`; its issues surface
    // at the change-set level rather than under a nested key.
    const changes = decode(changeSetChangesSchema, rest, ctx);
    return source === undefined ? { changes } : { source, changes };
});
export const artifactSchema = flattenedUnion({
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
