import { z } from 'zod';
import { ValidationError } from '../errors.js';
import { activitySchema } from './activities/activity.js';
import { sessionSchema } from './sessions/session.js';
import { sourceSchema } from './sources/source.js';
const MAX_PAGE_SIZE = 100;
/**
 * Construct a {@link PageSize}.
 *
 * Rejects zero and non-positive integers; values above 100 are coerced to 100
 * to mirror server behavior.
 */
export function pageSize(value) {
    if (!Number.isInteger(value)) {
        throw new ValidationError(`page size must be a positive integer, got ${value}`);
    }
    if (value < 1) {
        throw new ValidationError(`page size must be at least 1, got ${value}`);
    }
    return Math.min(value, MAX_PAGE_SIZE);
}
export const sourceListPageSchema = z.object({
    sources: z.array(sourceSchema),
    nextPageToken: z.string().optional(),
});
export const sessionListPageSchema = z.object({
    sessions: z.array(sessionSchema),
    nextPageToken: z.string().optional(),
});
export const activityListPageSchema = z.object({
    activities: z.array(activitySchema),
    nextPageToken: z.string().optional(),
});
