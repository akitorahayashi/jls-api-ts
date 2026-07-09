import { type ClientConfig } from '../config.js';
import { type Activity } from '../models/activities/activity.js';
import type { ActivityName } from '../models/activities/name.js';
import { type ActivityListPage, type PageSize, type SessionListPage, type SourceListPage } from '../models/pagination.js';
import type { SessionName } from '../models/sessions/name.js';
import type { Prompt } from '../models/sessions/prompt.js';
import { type CreateSessionRequest } from '../models/sessions/request.js';
import { type Session } from '../models/sessions/session.js';
import type { SourceName } from '../models/sources/name.js';
import { type Source } from '../models/sources/source.js';
/** One-shot fetch transport for the Jules API. */
export declare class JulesTransport {
    private readonly baseUrl;
    private readonly apiKey;
    private readonly timeoutMs;
    constructor(config: ClientConfig);
    listSources(filter?: string, size?: PageSize, pageToken?: string): Promise<SourceListPage>;
    getSource(name: SourceName): Promise<Source>;
    listSessions(size?: PageSize, pageToken?: string): Promise<SessionListPage>;
    getSession(name: SessionName): Promise<Session>;
    createSession(request: CreateSessionRequest): Promise<Session>;
    sendMessage(name: SessionName, prompt: Prompt): Promise<void>;
    approvePlan(name: SessionName): Promise<void>;
    listActivities(session: SessionName, size?: PageSize, pageToken?: string): Promise<ActivityListPage>;
    getActivity(name: ActivityName): Promise<Activity>;
    private send;
    private decodeBody;
    private getJson;
    private postJson;
    private postEmptySuccessJson;
    private postEmptySuccessWithoutBody;
}
