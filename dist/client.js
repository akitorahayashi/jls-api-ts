import { loadApiKey, processEnvProvider, } from './auth/env-provider.js';
import { DEFAULT_BASE_URL } from './config.js';
import { JulesTransport } from './transport/http.js';
/** Primary embedding entry point for the Jules API. */
export class Client {
    transport;
    constructor(config) {
        this.transport = new JulesTransport(config);
    }
    /**
     * Build a client from the `JULES_API_KEY` environment variable.
     *
     * Throws when the variable is absent or empty. Use the constructor for a
     * custom base URL or timeout.
     */
    static fromEnv(env = processEnvProvider) {
        const apiKey = loadApiKey(env);
        return new Client({ baseUrl: DEFAULT_BASE_URL, apiKey });
    }
    listSources(filter, pageSize, pageToken) {
        return this.transport.listSources(filter, pageSize, pageToken);
    }
    getSource(name) {
        return this.transport.getSource(name);
    }
    listSessions(pageSize, pageToken) {
        return this.transport.listSessions(pageSize, pageToken);
    }
    getSession(name) {
        return this.transport.getSession(name);
    }
    createSession(request) {
        return this.transport.createSession(request);
    }
    sendMessage(name, prompt) {
        return this.transport.sendMessage(name, prompt);
    }
    approvePlan(name) {
        return this.transport.approvePlan(name);
    }
    listActivities(session, pageSize, pageToken) {
        return this.transport.listActivities(session, pageSize, pageToken);
    }
    getActivity(name) {
        return this.transport.getActivity(name);
    }
    /**
     * Iterate every session, following pagination internally.
     *
     * Iteration stops when `nextPageToken` is absent or empty; an error terminates
     * iteration by throwing, and consumers own any retry policy.
     */
    async *streamSessions() {
        let pageToken;
        do {
            const page = await this.transport.listSessions(undefined, pageToken);
            yield* page.sessions;
            pageToken = page.nextPageToken;
        } while (pageToken !== undefined && pageToken !== '');
    }
    /** Iterate every source, following pagination internally. */
    async *streamSources(filter) {
        let pageToken;
        do {
            const page = await this.transport.listSources(filter, undefined, pageToken);
            yield* page.sources;
            pageToken = page.nextPageToken;
        } while (pageToken !== undefined && pageToken !== '');
    }
    /** Iterate every activity for a session, following pagination internally. */
    async *streamActivities(session) {
        let pageToken;
        do {
            const page = await this.transport.listActivities(session, undefined, pageToken);
            yield* page.activities;
            pageToken = page.nextPageToken;
        } while (pageToken !== undefined && pageToken !== '');
    }
}
