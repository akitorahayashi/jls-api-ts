import { brandedString, type Validated } from '../branded-string.js';

/** Validated, trimmed prompt text for session creation and messaging. */
export type Prompt = Validated<'Prompt'>;

const { create, schema } = brandedString<'Prompt'>((raw) => {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('prompt text cannot be empty');
  }
  return trimmed;
});

/** Construct a {@link Prompt}, throwing when the text is empty after trimming. */
export const prompt = create;
export const promptSchema = schema;
