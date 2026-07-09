import { z } from 'zod';
import { type UnknownVariant } from '../flattened-union.js';
import { type Artifact } from './artifact.js';
import { type AgentMessaged, type PlanApproved, type PlanGenerated, type ProgressUpdated, type SessionCompleted, type SessionFailed, type UserMessaged } from './event.js';
import { type ActivityName } from './name.js';
/** The single event variant flattened onto an {@link Activity}. */
export type ActivityEvent = {
    kind: 'agentMessaged';
    agentMessaged: AgentMessaged;
} | {
    kind: 'userMessaged';
    userMessaged: UserMessaged;
} | {
    kind: 'planGenerated';
    planGenerated: PlanGenerated;
} | {
    kind: 'planApproved';
    planApproved: PlanApproved;
} | {
    kind: 'progressUpdated';
    progressUpdated: ProgressUpdated;
} | {
    kind: 'sessionCompleted';
    sessionCompleted: SessionCompleted;
} | {
    kind: 'sessionFailed';
    sessionFailed: SessionFailed;
} | UnknownVariant;
export declare const activityEventSchema: z.ZodType<ActivityEvent, unknown, z.core.$ZodTypeInternals<ActivityEvent, unknown>>;
/** An activity resource: common fields plus exactly one flattened event variant. */
export interface Activity {
    name: ActivityName;
    id?: string;
    description?: string;
    createTime?: string;
    originator: string;
    artifacts: Artifact[];
    event: ActivityEvent;
}
export declare const activitySchema: z.ZodType<Activity>;
