import { z } from 'zod';
export const gitHubBranchSchema = z.object({
    displayName: z.string(),
});
export const gitHubRepoSchema = z.object({
    owner: z.string(),
    repo: z.string(),
    isPrivate: z.boolean(),
    defaultBranch: gitHubBranchSchema,
    branches: z.array(gitHubBranchSchema).default([]),
});
