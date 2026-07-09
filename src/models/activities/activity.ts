import { z } from 'zod';

import {
  flattenedUnion,
  type UnknownVariant,
  variant,
} from '../flattened-union.js';
import { decode, looseObject, optionalDecode } from '../loose-object.js';
import { type Artifact, artifactSchema } from './artifact.js';
import {
  type AgentMessaged,
  agentMessagedSchema,
  type PlanApproved,
  type PlanGenerated,
  type ProgressUpdated,
  planApprovedSchema,
  planGeneratedSchema,
  progressUpdatedSchema,
  type SessionCompleted,
  type SessionFailed,
  sessionCompletedSchema,
  sessionFailedSchema,
  type UserMessaged,
  userMessagedSchema,
} from './event.js';
import { type ActivityName, activityNameSchema } from './name.js';

/** The single event variant flattened onto an {@link Activity}. */
export type ActivityEvent =
  | { kind: 'agentMessaged'; agentMessaged: AgentMessaged }
  | { kind: 'userMessaged'; userMessaged: UserMessaged }
  | { kind: 'planGenerated'; planGenerated: PlanGenerated }
  | { kind: 'planApproved'; planApproved: PlanApproved }
  | { kind: 'progressUpdated'; progressUpdated: ProgressUpdated }
  | { kind: 'sessionCompleted'; sessionCompleted: SessionCompleted }
  | { kind: 'sessionFailed'; sessionFailed: SessionFailed }
  | UnknownVariant;

export const activityEventSchema = flattenedUnion<ActivityEvent>({
  typeName: 'activity event',
  variants: [
    variant('agentMessaged', agentMessagedSchema, (agentMessaged) => ({
      kind: 'agentMessaged',
      agentMessaged,
    })),
    variant('userMessaged', userMessagedSchema, (userMessaged) => ({
      kind: 'userMessaged',
      userMessaged,
    })),
    variant('planGenerated', planGeneratedSchema, (planGenerated) => ({
      kind: 'planGenerated',
      planGenerated,
    })),
    variant('planApproved', planApprovedSchema, (planApproved) => ({
      kind: 'planApproved',
      planApproved,
    })),
    variant('progressUpdated', progressUpdatedSchema, (progressUpdated) => ({
      kind: 'progressUpdated',
      progressUpdated,
    })),
    variant('sessionCompleted', sessionCompletedSchema, (sessionCompleted) => ({
      kind: 'sessionCompleted',
      sessionCompleted,
    })),
    variant('sessionFailed', sessionFailedSchema, (sessionFailed) => ({
      kind: 'sessionFailed',
      sessionFailed,
    })),
  ],
  empty: { kind: 'reject', message: 'activity carries no known event variant' },
  unknown: (fields) => ({ kind: 'unknown', fields }),
});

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

const COMMON_KEYS = [
  'name',
  'id',
  'description',
  'createTime',
  'originator',
  'artifacts',
];

export const activitySchema: z.ZodType<Activity> = looseObject<Activity>(
  (raw, ctx) => {
    const name = decode(activityNameSchema, raw.name, ctx, 'name');
    const originator = decode(z.string(), raw.originator, ctx, 'originator');
    const artifacts =
      raw.artifacts === undefined
        ? []
        : decode(z.array(artifactSchema), raw.artifacts, ctx, 'artifacts');
    const id = optionalDecode(z.string(), raw.id, ctx, 'id');
    const description = optionalDecode(
      z.string(),
      raw.description,
      ctx,
      'description',
    );
    const createTime = optionalDecode(
      z.string(),
      raw.createTime,
      ctx,
      'createTime',
    );

    const rest = Object.fromEntries(
      Object.entries(raw).filter(([key]) => !COMMON_KEYS.includes(key)),
    );
    const event = decode(activityEventSchema, rest, ctx);

    const activity: Activity = { name, originator, artifacts, event };
    if (id !== undefined) {
      activity.id = id;
    }
    if (description !== undefined) {
      activity.description = description;
    }
    if (createTime !== undefined) {
      activity.createTime = createTime;
    }
    return activity;
  },
);
