import { z } from 'zod';

/**
 * Decoding helpers for open objects that pull named fields out of a raw record
 * and classify the remainder (a flattened union or preserved unknown fields).
 *
 * A failed field decode adds its issues and aborts the surrounding build via a
 * private sentinel, so {@link looseObject} can translate the abort into a decode
 * failure without threading a success flag through every field.
 */

const ABORT = Symbol('loose-object-abort');

/** Decode a required field, prefixing issues with `path` when given. */
export function decode<T>(
  schema: z.ZodType<T>,
  value: unknown,
  ctx: z.RefinementCtx,
  path?: PropertyKey,
): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    for (const issue of result.error.issues) {
      ctx.addIssue(
        path === undefined
          ? { ...issue }
          : { ...issue, path: [path, ...issue.path] },
      );
    }
    throw ABORT;
  }
  return result.data;
}

/** Decode an optional field, returning `undefined` when the field is absent. */
export function optionalDecode<T>(
  schema: z.ZodType<T>,
  value: unknown,
  ctx: z.RefinementCtx,
  path?: PropertyKey,
): T | undefined {
  if (value === undefined) {
    return undefined;
  }
  return decode(schema, value, ctx, path);
}

/** Add a custom issue and abort the surrounding build. */
export function fail(ctx: z.RefinementCtx, message: string): never {
  ctx.addIssue({ code: 'custom', message });
  throw ABORT;
}

/** Build a schema for an open object from a raw-record builder. */
export function looseObject<Out>(
  build: (raw: Record<string, unknown>, ctx: z.RefinementCtx) => Out,
): z.ZodType<Out> {
  return z.record(z.string(), z.unknown()).transform((raw, ctx): Out => {
    try {
      return build(raw, ctx);
    } catch (error) {
      if (error === ABORT) {
        return z.NEVER;
      }
      throw error;
    }
  });
}
