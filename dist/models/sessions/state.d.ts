import { z } from 'zod';
/**
 * Known session states.
 *
 * The state is an open enum: unknown additive server values are preserved as
 * their raw string rather than rejected, so additive API growth does not break
 * a consumer.
 */
export declare const SessionState: {
    readonly Unspecified: "STATE_UNSPECIFIED";
    readonly Queued: "QUEUED";
    readonly Planning: "PLANNING";
    readonly AwaitingPlanApproval: "AWAITING_PLAN_APPROVAL";
    readonly AwaitingUserFeedback: "AWAITING_USER_FEEDBACK";
    readonly InProgress: "IN_PROGRESS";
    readonly Paused: "PAUSED";
    readonly Failed: "FAILED";
    readonly Completed: "COMPLETED";
};
export type KnownSessionState = (typeof SessionState)[keyof typeof SessionState];
export type SessionState = KnownSessionState | (string & {});
/** Whether a decoded state is one this client version recognizes. */
export declare function isKnownSessionState(value: string): value is KnownSessionState;
export declare const sessionStateSchema: z.ZodType<SessionState>;
