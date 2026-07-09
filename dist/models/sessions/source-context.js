import { z } from 'zod';
import { flattenedUnion, variant, } from '../flattened-union.js';
import { decode, looseObject, optionalDecode } from '../loose-object.js';
import { sourceNameSchema } from '../sources/name.js';
import { startingBranchSchema, } from './starting-branch.js';
export const gitHubRepoContextSchema = z.object({
    startingBranch: startingBranchSchema,
});
export const sourceContextDetailSchema = flattenedUnion({
    typeName: 'sourceContext.context',
    variants: [
        variant('githubRepoContext', gitHubRepoContextSchema, (githubRepoContext) => ({
            kind: 'githubRepoContext',
            githubRepoContext,
        })),
    ],
    empty: { kind: 'accept', value: () => ({ kind: 'repoless' }) },
    unknown: (fields) => ({ kind: 'unknown', fields }),
});
const OWN_KEYS = ['source', 'environmentVariablesEnabled'];
export const sourceContextSchema = looseObject((raw, ctx) => {
    const source = decode(sourceNameSchema, raw.source, ctx, 'source');
    const environmentVariablesEnabled = optionalDecode(z.boolean(), raw.environmentVariablesEnabled, ctx, 'environmentVariablesEnabled');
    const rest = Object.fromEntries(Object.entries(raw).filter(([key]) => !OWN_KEYS.includes(key)));
    const context = decode(sourceContextDetailSchema, rest, ctx);
    const result = { source, context };
    if (environmentVariablesEnabled !== undefined) {
        result.environmentVariablesEnabled = environmentVariablesEnabled;
    }
    return result;
});
/** Build a repo-backed source context for a create request. */
export function githubSourceContext(source, branch) {
    return {
        source,
        context: {
            kind: 'githubRepoContext',
            githubRepoContext: { startingBranch: branch },
        },
    };
}
/** Whether a source context is repo-less (no GitHub repo context present). */
export function isRepoLess(context) {
    return context.context.kind === 'repoless';
}
/** The GitHub repo context, when the source context is repo-backed. */
export function githubRepoContextOf(context) {
    return context.context.kind === 'githubRepoContext'
        ? context.context.githubRepoContext
        : undefined;
}
/** Serialize a source context into its wire body shape for a create request. */
export function sourceContextToWire(context) {
    const wire = { source: context.source };
    if (context.context.kind === 'githubRepoContext') {
        wire.githubRepoContext = {
            startingBranch: context.context.githubRepoContext.startingBranch,
        };
    }
    else if (context.context.kind === 'unknown') {
        Object.assign(wire, context.context.fields);
    }
    return wire;
}
