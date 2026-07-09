import {
  type EnvProvider,
  loadApiKey,
  processEnvProvider,
} from './auth/env-provider.js';
import { type ClientConfig, DEFAULT_BASE_URL } from './config.js';
import type { Activity } from './models/activities/activity.js';
import type { ActivityName } from './models/activities/name.js';
import type {
  ActivityListPage,
  PageSize,
  SessionListPage,
  SourceListPage,
} from './models/pagination.js';
import type { SessionName } from './models/sessions/name.js';
import type { Prompt } from './models/sessions/prompt.js';
import type { CreateSessionRequest } from './models/sessions/request.js';
import type { Session } from './models/sessions/session.js';
import type { SourceName } from './models/sources/name.js';
import type { Source } from './models/sources/source.js';
import { JulesTransport } from './transport/http.js';

/** Primary embedding entry point for the Jules API. */
export class Client {
  private readonly transport: JulesTransport;

  constructor(config: ClientConfig) {
    this.transport = new JulesTransport(config);
  }

  /**
   * Build a client from the `JULES_API_KEY` environment variable.
   *
   * Throws when the variable is absent or empty. Use the constructor for a
   * custom base URL or timeout.
   */
  static fromEnv(env: EnvProvider = processEnvProvider): Client {
    const apiKey = loadApiKey(env);
    return new Client({ baseUrl: DEFAULT_BASE_URL, apiKey });
  }

  listSources(
    filter?: string,
    pageSize?: PageSize,
    pageToken?: string,
  ): Promise<SourceListPage> {
    return this.transport.listSources(filter, pageSize, pageToken);
  }

  getSource(name: SourceName): Promise<Source> {
    return this.transport.getSource(name);
  }

  listSessions(
    pageSize?: PageSize,
    pageToken?: string,
  ): Promise<SessionListPage> {
    return this.transport.listSessions(pageSize, pageToken);
  }

  getSession(name: SessionName): Promise<Session> {
    return this.transport.getSession(name);
  }

  createSession(request: CreateSessionRequest): Promise<Session> {
    return this.transport.createSession(request);
  }

  sendMessage(name: SessionName, prompt: Prompt): Promise<void> {
    return this.transport.sendMessage(name, prompt);
  }

  approvePlan(name: SessionName): Promise<void> {
    return this.transport.approvePlan(name);
  }

  listActivities(
    session: SessionName,
    pageSize?: PageSize,
    pageToken?: string,
  ): Promise<ActivityListPage> {
    return this.transport.listActivities(session, pageSize, pageToken);
  }

  getActivity(name: ActivityName): Promise<Activity> {
    return this.transport.getActivity(name);
  }

  /**
   * Iterate every session, following pagination internally.
   *
   * Iteration stops when `nextPageToken` is absent or empty; an error terminates
   * iteration by throwing, and consumers own any retry policy.
   */
  async *streamSessions(): AsyncIterableIterator<Session> {
    let pageToken: string | undefined;
    do {
      const page = await this.transport.listSessions(undefined, pageToken);
      yield* page.sessions;
      pageToken = page.nextPageToken;
    } while (pageToken !== undefined && pageToken !== '');
  }

  /** Iterate every source, following pagination internally. */
  async *streamSources(filter?: string): AsyncIterableIterator<Source> {
    let pageToken: string | undefined;
    do {
      const page = await this.transport.listSources(
        filter,
        undefined,
        pageToken,
      );
      yield* page.sources;
      pageToken = page.nextPageToken;
    } while (pageToken !== undefined && pageToken !== '');
  }

  /** Iterate every activity for a session, following pagination internally. */
  async *streamActivities(
    session: SessionName,
  ): AsyncIterableIterator<Activity> {
    let pageToken: string | undefined;
    do {
      const page = await this.transport.listActivities(
        session,
        undefined,
        pageToken,
      );
      yield* page.activities;
      pageToken = page.nextPageToken;
    } while (pageToken !== undefined && pageToken !== '');
  }
}
