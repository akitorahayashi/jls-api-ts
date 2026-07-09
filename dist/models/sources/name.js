import { brandedString } from '../branded-string.js';
const { create, schema } = brandedString((raw) => {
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
