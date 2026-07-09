import { brandedString } from '../branded-string.js';
const { create, schema } = brandedString((raw) => {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
        throw new Error('Starting branch cannot be empty');
    }
    // The reference rejects the Unicode White_Space set (Rust char::is_whitespace).
    if (/\p{White_Space}/u.test(trimmed)) {
        throw new Error('Starting branch cannot contain whitespace');
    }
    return trimmed;
});
/** Construct a {@link StartingBranch}, throwing when empty or containing whitespace. */
export const startingBranch = create;
export const startingBranchSchema = schema;
