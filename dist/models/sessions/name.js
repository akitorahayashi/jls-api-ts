import { brandedString } from '../branded-string.js';
const { create, schema } = brandedString((raw) => {
    if (!raw.startsWith('sessions/')) {
        throw new Error(`session name must be a single segment: ${raw}`);
    }
    const suffix = raw.slice('sessions/'.length);
    if (suffix.length === 0) {
        throw new Error('session name cannot be empty');
    }
    if (suffix.includes('/')) {
        throw new Error(`session name must be a single segment: ${raw}`);
    }
    return raw;
});
/** Construct a {@link SessionName}, throwing on an invalid resource name. */
export const sessionName = create;
export const sessionNameSchema = schema;
