import { brandedString, type Validated } from '../branded-string.js';

/** A validated starting branch name (non-empty, no whitespace). */
export type StartingBranch = Validated<'StartingBranch'>;

const { create, schema } = brandedString<'StartingBranch'>((raw) => {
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
