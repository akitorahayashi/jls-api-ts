import { z } from 'zod';
/**
 * Shared classification for flattened oneof-style unions in API responses.
 *
 * The Jules schema models several unions as a flattened object carrying one
 * known discriminator field (`SessionOutput`, `Artifact`, activity events,
 * `sourceContext.context`, `Source` payload, `ChangeSet` change). Every such
 * object is open (`additionalProperties: true`), so an unknown sibling field is
 * ignored, an unknown-only object is preserved opaquely for forward
 * compatibility, and an item carrying two known discriminators is rejected.
 * This module centralizes that classification so every union decodes
 * identically; each caller supplies the inner schema per variant and decides
 * whether an empty item is valid.
 */
/** An opaque variant preserving fields that carry no known discriminator. */
export interface UnknownVariant {
    kind: 'unknown';
    fields: Record<string, unknown>;
}
export interface Variant<Out> {
    /** Wire discriminator key. */
    key: string;
    /** Schema for the value carried under {@link Variant.key}. */
    schema: z.ZodType;
    /** Wrap the decoded inner value into the union's output shape. */
    wrap: (value: never) => Out;
}
/** Declare a union variant, pairing a discriminator key with its inner schema. */
export declare function variant<T, Out>(key: string, schema: z.ZodType<T>, wrap: (value: T) => Out): Variant<Out>;
type EmptyPolicy<Out> = {
    kind: 'reject';
    message: string;
} | {
    kind: 'accept';
    value: () => Out;
};
interface Config<Out> {
    /** Name used in rejection messages. */
    typeName: string;
    variants: ReadonlyArray<Variant<Out>>;
    /** Behavior when no known discriminator and no unknown fields are present. */
    empty: EmptyPolicy<Out>;
    /** Build the opaque variant when only unknown fields are present. */
    unknown: (fields: Record<string, unknown>) => Out;
}
/**
 * Build a schema for a flattened discriminated union.
 *
 * Rejects an item carrying more than one known variant. A single known variant
 * wins over any unknown sibling fields. An item with no known variant is either
 * accepted as the empty variant or rejected, per {@link Config.empty}; an item
 * with only unknown fields is preserved via {@link Config.unknown}.
 */
export declare function flattenedUnion<Out>(config: Config<Out>): z.ZodType<Out>;
export {};
