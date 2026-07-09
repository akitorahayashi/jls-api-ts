import { z } from 'zod';
import { type UnknownVariant } from '../flattened-union.js';
import { type GitHubRepo } from './github-repo.js';
import { type SourceName } from './name.js';
/** The repository payload carried by a {@link Source}. */
export type SourceDetail = {
    kind: 'githubRepo';
    githubRepo: GitHubRepo;
} | UnknownVariant;
export declare const sourceDetailSchema: z.ZodType<SourceDetail, unknown, z.core.$ZodTypeInternals<SourceDetail, unknown>>;
/** A source resource returned by the Jules API. */
export interface Source {
    name: SourceName;
    id?: string;
    source: SourceDetail;
}
export declare const sourceSchema: z.ZodType<Source>;
