import { z } from 'zod';
export declare const gitHubBranchSchema: z.ZodObject<{
    displayName: z.ZodString;
}, z.core.$strip>;
export type GitHubBranch = z.infer<typeof gitHubBranchSchema>;
export declare const gitHubRepoSchema: z.ZodObject<{
    owner: z.ZodString;
    repo: z.ZodString;
    isPrivate: z.ZodBoolean;
    defaultBranch: z.ZodObject<{
        displayName: z.ZodString;
    }, z.core.$strip>;
    branches: z.ZodDefault<z.ZodArray<z.ZodObject<{
        displayName: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type GitHubRepo = z.infer<typeof gitHubRepoSchema>;
