import { brandedString, type Validated } from '../branded-string.js';

/**
 * A validated source resource name (`sources/...`).
 *
 * The source portion may contain slashes (for example `sources/github/owner/repo`).
 */
export type SourceName = Validated<'SourceName'>;

const { create, schema } = brandedString<'SourceName'>((raw) => {
  if (!raw.startsWith('sources/')) {
    throw new Error(`source name must start with sources/: ${raw}`);
  }
  const suffix = raw.slice('sources/'.length);
  if (suffix.length === 0) {
    throw new Error('source name cannot be empty');
  }
  return raw;
});

/** Construct a {@link SourceName}, throwing on an invalid resource name. */
export const sourceName = create;
export const sourceNameSchema = schema;
