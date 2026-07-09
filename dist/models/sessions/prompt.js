import { brandedString } from '../branded-string.js';
const { create, schema } = brandedString((raw) => {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
        throw new Error('prompt text cannot be empty');
    }
    return trimmed;
});
/** Construct a {@link Prompt}, throwing when the text is empty after trimming. */
export const prompt = create;
export const promptSchema = schema;
