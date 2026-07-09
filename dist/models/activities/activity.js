import { z } from 'zod';
import { flattenedUnion, variant, } from '../flattened-union.js';
import { decode, looseObject, optionalDecode } from '../loose-object.js';
import { artifactSchema } from './artifact.js';
import { agentMessagedSchema, planApprovedSchema, planGeneratedSchema, progressUpdatedSchema, sessionCompletedSchema, sessionFailedSchema, userMessagedSchema, } from './event.js';
import { activityNameSchema } from './name.js';
export const activityEventSchema = flattenedUnion({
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
const COMMON_KEYS = [
    'name',
    'id',
    'description',
    'createTime',
    'originator',
    'artifacts',
];
export const activitySchema = looseObject((raw, ctx) => {
    const name = decode(activityNameSchema, raw.name, ctx, 'name');
    const originator = decode(z.string(), raw.originator, ctx, 'originator');
    const artifacts = raw.artifacts === undefined
        ? []
        : decode(z.array(artifactSchema), raw.artifacts, ctx, 'artifacts');
    const id = optionalDecode(z.string(), raw.id, ctx, 'id');
    const description = optionalDecode(z.string(), raw.description, ctx, 'description');
    const createTime = optionalDecode(z.string(), raw.createTime, ctx, 'createTime');
    const rest = Object.fromEntries(Object.entries(raw).filter(([key]) => !COMMON_KEYS.includes(key)));
    const event = decode(activityEventSchema, rest, ctx);
    const activity = { name, originator, artifacts, event };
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
});
