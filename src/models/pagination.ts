import { z } from 'zod';

import { ValidationError } from '../errors.js';
import { activitySchema } from './activities/activity.js';
import { sessionSchema } from './sessions/session.js';
import { sourceSchema } from './sources/source.js';

const MAX_PAGE_SIZE = 100;

/** A validated page size for list operations. */
export type PageSize = number & { readonly __brand: 'PageSize' };

/**
 * Construct a {@link PageSize}.
 *
 * Rejects zero and non-positive integers; values above 100 are coerced to 100
 * to mirror server behavior.
 */
export function pageSize(value: number): PageSize {
  if (!Number.isInteger(value)) {
    throw new ValidationError(
      `page size must be a positive integer, got ${value}`,
    );
  }
  if (value < 1) {
    throw new ValidationError(`page size must be at least 1, got ${value}`);
  }
  return Math.min(value, MAX_PAGE_SIZE) as PageSize;
}

export const sourceListPageSchema = z.object({
  sources: z.array(sourceSchema),
  nextPageToken: z.string().optional(),
});
export type SourceListPage = z.infer<typeof sourceListPageSchema>;

export const sessionListPageSchema = z.object({
  sessions: z.array(sessionSchema),
  nextPageToken: z.string().optional(),
});
export type SessionListPage = z.infer<typeof sessionListPageSchema>;

export const activityListPageSchema = z.object({
  activities: z.array(activitySchema),
  nextPageToken: z.string().optional(),
});
export type ActivityListPage = z.infer<typeof activityListPageSchema>;
