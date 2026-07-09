import { type EnvProvider } from './auth/env-provider.js';
import { type ClientConfig } from './config.js';
import type { Activity } from './models/activities/activity.js';
import type { ActivityName } from './models/activities/name.js';
import type { ActivityListPage, PageSize, SessionListPage, SourceListPage } from './models/pagination.js';
import type { SessionName } from './models/sessions/name.js';
import type { Prompt } from './models/sessions/prompt.js';
import type { CreateSessionRequest } from './models/sessions/request.js';
import type { Session } from './models/sessions/session.js';
import type { SourceName } from './models/sources/name.js';
import type { Source } from './models/sources/source.js';
/** Primary embedding entry point for the Jules API. */
export declare class Client {
    private readonly transport;
    constructor(config: ClientConfig);
    /**
     * Build a client from the `JULES_API_KEY` environment variable.
     *
     * Throws when the variable is absent or empty. Use the constructor for a
     * custom base URL or timeout.
     */
    static fromEnv(env?: EnvProvider): Client;
    listSources(filter?: string, pageSize?: PageSize, pageToken?: string): Promise<SourceListPage>;
    getSource(name: SourceName): Promise<Source>;
    listSessions(pageSize?: PageSize, pageToken?: string): Promise<SessionListPage>;
    getSession(name: SessionName): Promise<Session>;
    createSession(request: CreateSessionRequest): Promise<Session>;
    sendMessage(name: SessionName, prompt: Prompt): Promise<void>;
    approvePlan(name: SessionName): Promise<void>;
    listActivities(session: SessionName, pageSize?: PageSize, pageToken?: string): Promise<ActivityListPage>;
    getActivity(name: ActivityName): Promise<Activity>;
    /**
     * Iterate every session, following pagination internally.
     *
     * Iteration stops when `nextPageToken` is absent or empty; an error terminates
     * iteration by throwing, and consumers own any retry policy.
     */
    streamSessions(): AsyncIterableIterator<Session>;
    /** Iterate every source, following pagination internally. */
    streamSources(filter?: string): AsyncIterableIterator<Source>;
    /** Iterate every activity for a session, following pagination internally. */
    streamActivities(session: SessionName): AsyncIterableIterator<Activity>;
}
