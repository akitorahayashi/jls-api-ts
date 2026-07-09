import { z } from 'zod';
/** Declare a union variant, pairing a discriminator key with its inner schema. */
export function variant(key, schema, wrap) {
    return { key, schema, wrap: wrap };
}
const objectRecord = z.record(z.string(), z.unknown());
/**
 * Build a schema for a flattened discriminated union.
 *
 * Rejects an item carrying more than one known variant. A single known variant
 * wins over any unknown sibling fields. An item with no known variant is either
 * accepted as the empty variant or rejected, per {@link Config.empty}; an item
 * with only unknown fields is preserved via {@link Config.unknown}.
 */
export function flattenedUnion(config) {
    const knownKeys = config.variants.map((variant) => variant.key);
    return objectRecord.transform((fields, ctx) => {
        const present = knownKeys.filter((key) => key in fields);
        if (present.length > 1) {
            ctx.addIssue({
                code: 'custom',
                message: `${config.typeName} carries multiple known variants: ${present[0]} and ${present[1]}`,
            });
            return z.NEVER;
        }
        if (present.length === 1) {
            const key = present[0];
            const variant = config.variants.find((candidate) => candidate.key === key);
            const decoded = variant.schema.safeParse(fields[key]);
            if (!decoded.success) {
                for (const issue of decoded.error.issues) {
                    ctx.addIssue({ ...issue, path: [key, ...issue.path] });
                }
                return z.NEVER;
            }
            return variant.wrap(decoded.data);
        }
        if (Object.keys(fields).length === 0) {
            if (config.empty.kind === 'reject') {
                ctx.addIssue({ code: 'custom', message: config.empty.message });
                return z.NEVER;
            }
            return config.empty.value();
        }
        return config.unknown(fields);
    });
}
