import { z } from 'zod';
/** Decode a required field, prefixing issues with `path` when given. */
export declare function decode<T>(schema: z.ZodType<T>, value: unknown, ctx: z.RefinementCtx, path?: PropertyKey): T;
/** Decode an optional field, returning `undefined` when the field is absent. */
export declare function optionalDecode<T>(schema: z.ZodType<T>, value: unknown, ctx: z.RefinementCtx, path?: PropertyKey): T | undefined;
/** Add a custom issue and abort the surrounding build. */
export declare function fail(ctx: z.RefinementCtx, message: string): never;
/** Build a schema for an open object from a raw-record builder. */
export declare function looseObject<Out>(build: (raw: Record<string, unknown>, ctx: z.RefinementCtx) => Out): z.ZodType<Out>;
