import { z } from 'zod';
import { type UnknownVariant } from '../flattened-union.js';
import { type SourceName } from '../sources/name.js';
import { type StartingBranch } from './starting-branch.js';
export declare const gitHubRepoContextSchema: z.ZodObject<{
    startingBranch: z.ZodType<import("../branded-string.js").Validated<"StartingBranch">, unknown, z.core.$ZodTypeInternals<import("../branded-string.js").Validated<"StartingBranch">, unknown>>;
}, z.core.$strip>;
export type GitHubRepoContext = z.infer<typeof gitHubRepoContextSchema>;
/**
 * The context union carried by a {@link SourceContext}.
 *
 * A repo-backed session carries `githubRepoContext`; a repo-less session omits
 * it (decoded as the `repoless` variant).
 */
export type SourceContextDetail = {
    kind: 'githubRepoContext';
    githubRepoContext: GitHubRepoContext;
} | {
    kind: 'repoless';
} | UnknownVariant;
export declare const sourceContextDetailSchema: z.ZodType<SourceContextDetail, unknown, z.core.$ZodTypeInternals<SourceContextDetail, unknown>>;
/** Source context for a session. `context` distinguishes repo-backed from repo-less. */
export interface SourceContext {
    source: SourceName;
    environmentVariablesEnabled?: boolean;
    context: SourceContextDetail;
}
export declare const sourceContextSchema: z.ZodType<SourceContext, unknown, z.core.$ZodTypeInternals<SourceContext, unknown>>;
/** Build a repo-backed source context for a create request. */
export declare function githubSourceContext(source: SourceName, branch: StartingBranch): SourceContext;
/** Whether a source context is repo-less (no GitHub repo context present). */
export declare function isRepoLess(context: SourceContext): boolean;
/** The GitHub repo context, when the source context is repo-backed. */
export declare function githubRepoContextOf(context: SourceContext): GitHubRepoContext | undefined;
/** Serialize a source context into its wire body shape for a create request. */
export declare function sourceContextToWire(context: SourceContext): Record<string, unknown>;
