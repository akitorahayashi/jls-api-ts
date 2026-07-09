import { z } from 'zod';
import { flattenedUnion, variant, } from '../flattened-union.js';
import { decode, fail, looseObject, optionalDecode } from '../loose-object.js';
import { gitHubRepoSchema } from './github-repo.js';
import { sourceNameSchema } from './name.js';
export const sourceDetailSchema = flattenedUnion({
    typeName: 'source',
    variants: [
        variant('githubRepo', gitHubRepoSchema, (githubRepo) => ({
            kind: 'githubRepo',
            githubRepo,
        })),
    ],
    empty: {
        kind: 'reject',
        message: 'source oneof requires at least one field',
    },
    unknown: (fields) => ({ kind: 'unknown', fields }),
});
const OWN_KEYS = ['name', 'id', 'source', 'githubRepo'];
export const sourceSchema = looseObject((raw, ctx) => {
    const name = decode(sourceNameSchema, raw.name, ctx, 'name');
    const id = optionalDecode(z.string(), raw.id, ctx, 'id');
    const hasNested = raw.source !== undefined;
    const hasTopLevel = raw.githubRepo !== undefined;
    if (hasNested && hasTopLevel) {
        fail(ctx, 'source union contains both nested and top-level githubRepo fields');
    }
    let source;
    if (hasNested) {
        source = decode(sourceDetailSchema, raw.source, ctx, 'source');
    }
    else if (hasTopLevel) {
        source = {
            kind: 'githubRepo',
            githubRepo: decode(gitHubRepoSchema, raw.githubRepo, ctx, 'githubRepo'),
        };
    }
    else {
        const extra = Object.fromEntries(Object.entries(raw).filter(([key]) => !OWN_KEYS.includes(key)));
        if (Object.keys(extra).length === 0) {
            fail(ctx, 'missing field: source');
        }
        source = { kind: 'unknown', fields: extra };
    }
    return id === undefined ? { name, source } : { name, id, source };
});
