import { brandedString, type Validated } from '../branded-string.js';

const MAX_TITLE_BYTES = 255;
const encoder = new TextEncoder();

/** A validated, trimmed session title. */
export type Title = Validated<'Title'>;

const { create, schema } = brandedString<'Title'>((raw) => {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('title cannot be empty');
  }
  // The reference bounds the title by UTF-8 byte length, not code-unit count.
  if (encoder.encode(trimmed).length > MAX_TITLE_BYTES) {
    throw new Error(`title exceeds max length of ${MAX_TITLE_BYTES} bytes`);
  }
  return trimmed;
});

/** Construct a {@link Title}, throwing when empty or too long after trimming. */
export const title = create;
export const titleSchema = schema;
