import { brandedString } from '../branded-string.js';
const { create, schema } = brandedString((raw) => {
    const [scope, session, kind, activity, ...rest] = raw.split('/');
    const valid = rest.length === 0 &&
        scope === 'sessions' &&
        kind === 'activities' &&
        (session?.length ?? 0) > 0 &&
        (activity?.length ?? 0) > 0;
    if (!valid) {
        throw new Error(`activity name must match sessions/*/activities/*: ${raw}`);
    }
    return raw;
});
/** Construct an {@link ActivityName}, throwing on an invalid resource name. */
export const activityName = create;
export const activityNameSchema = schema;
