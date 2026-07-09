import { z } from 'zod';

/**
 * Known session states.
 *
 * The state is an open enum: unknown additive server values are preserved as
 * their raw string rather than rejected, so additive API growth does not break
 * a consumer.
 */
export const SessionState = {
  Unspecified: 'STATE_UNSPECIFIED',
  Queued: 'QUEUED',
  Planning: 'PLANNING',
  AwaitingPlanApproval: 'AWAITING_PLAN_APPROVAL',
  AwaitingUserFeedback: 'AWAITING_USER_FEEDBACK',
  InProgress: 'IN_PROGRESS',
  Paused: 'PAUSED',
  Failed: 'FAILED',
  Completed: 'COMPLETED',
} as const;

export type KnownSessionState =
  (typeof SessionState)[keyof typeof SessionState];

// The `string & {}` arm preserves unknown server values while keeping the known
// literals available for comparison and autocomplete.
export type SessionState = KnownSessionState | (string & {});

const knownStates: readonly string[] = Object.values(SessionState);

/** Whether a decoded state is one this client version recognizes. */
export function isKnownSessionState(value: string): value is KnownSessionState {
  return knownStates.includes(value);
}

export const sessionStateSchema: z.ZodType<SessionState> = z.string();
