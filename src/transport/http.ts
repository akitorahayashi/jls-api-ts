import type { z } from 'zod';

import { type ClientConfig, DEFAULT_TIMEOUT_MS } from '../config.js';
import {
  ApiContractViolationError,
  TransportError,
  ValidationError,
} from '../errors.js';
import {
  type Activity,
  activitySchema,
} from '../models/activities/activity.js';
import type { ActivityName } from '../models/activities/name.js';
import {
  type ActivityListPage,
  activityListPageSchema,
  type PageSize,
  type SessionListPage,
  type SourceListPage,
  sessionListPageSchema,
  sourceListPageSchema,
} from '../models/pagination.js';
import type { SessionName } from '../models/sessions/name.js';
import type { Prompt } from '../models/sessions/prompt.js';
import {
  type CreateSessionRequest,
  createSessionRequestBody,
  sendMessageBody,
} from '../models/sessions/request.js';
import { type Session, sessionSchema } from '../models/sessions/session.js';
import type { SourceName } from '../models/sources/name.js';
import { type Source, sourceSchema } from '../models/sources/source.js';
import { decodeErrorResponse } from './error-decode.js';
import * as path from './path.js';

type QueryParams = Array<[string, string]>;

function paginationParams(size?: PageSize, pageToken?: string): QueryParams {
  const params: QueryParams = [];
  if (size !== undefined) {
    params.push(['pageSize', String(size)]);
  }
  if (pageToken !== undefined) {
    params.push(['pageToken', pageToken]);
  }
  return params;
}

/** One-shot fetch transport for the Jules API. */
export class JulesTransport {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;

  constructor(config: ClientConfig) {
    const baseUrl = config.baseUrl.replace(/\/+$/, '');
    if (baseUrl.endsWith('/v1alpha')) {
      throw new ValidationError(
        `base URL must exclude the /v1alpha version prefix (the transport appends it): ${config.baseUrl}`,
      );
    }
    try {
      new Headers({ 'x-goog-api-key': config.apiKey });
    } catch (error) {
      throw new ValidationError(
        `invalid API key value: ${(error as Error).message}`,
      );
    }
    this.baseUrl = baseUrl;
    this.apiKey = config.apiKey;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  async listSources(
    filter?: string,
    size?: PageSize,
    pageToken?: string,
  ): Promise<SourceListPage> {
    const params = paginationParams(size, pageToken);
    if (filter !== undefined) {
      params.push(['filter', filter]);
    }
    return this.getJson(
      path.sourcesListPath(this.baseUrl),
      sourceListPageSchema,
      params,
    );
  }

  async getSource(name: SourceName): Promise<Source> {
    return this.getJson(path.sourcePath(this.baseUrl, name), sourceSchema);
  }

  async listSessions(
    size?: PageSize,
    pageToken?: string,
  ): Promise<SessionListPage> {
    return this.getJson(
      path.sessionsListPath(this.baseUrl),
      sessionListPageSchema,
      paginationParams(size, pageToken),
    );
  }

  async getSession(name: SessionName): Promise<Session> {
    return this.getJson(path.sessionPath(this.baseUrl, name), sessionSchema);
  }

  async createSession(request: CreateSessionRequest): Promise<Session> {
    return this.postJson(
      path.sessionsCreatePath(this.baseUrl),
      createSessionRequestBody(request),
      sessionSchema,
    );
  }

  async sendMessage(name: SessionName, prompt: Prompt): Promise<void> {
    await this.postEmptySuccessJson(
      path.sendMessagePath(this.baseUrl, name),
      sendMessageBody(prompt),
    );
  }

  async approvePlan(name: SessionName): Promise<void> {
    await this.postEmptySuccessWithoutBody(
      path.approvePlanPath(this.baseUrl, name),
    );
  }

  async listActivities(
    session: SessionName,
    size?: PageSize,
    pageToken?: string,
  ): Promise<ActivityListPage> {
    return this.getJson(
      path.activitiesListPath(this.baseUrl, session),
      activityListPageSchema,
      paginationParams(size, pageToken),
    );
  }

  async getActivity(name: ActivityName): Promise<Activity> {
    return this.getJson(path.activityPath(this.baseUrl, name), activitySchema);
  }

  private async send(
    url: string,
    init: RequestInit,
  ): Promise<{ status: number; body: string }> {
    const headers = new Headers(init.headers);
    headers.set('x-goog-api-key', this.apiKey);
    try {
      const response = await fetch(url, {
        ...init,
        headers,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      const body = await response.text();
      return { status: response.status, body };
    } catch (error) {
      throw new TransportError((error as Error).message, { cause: error });
    }
  }

  private decodeBody<T>(status: number, body: string, schema: z.ZodType<T>): T {
    if (status >= 200 && status < 300) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(body);
      } catch (error) {
        throw new ApiContractViolationError(
          status,
          body,
          `JSON parse: ${(error as Error).message}`,
        );
      }
      const result = schema.safeParse(parsed);
      if (!result.success) {
        throw new ApiContractViolationError(status, body, result.error.message);
      }
      return result.data;
    }
    throw decodeErrorResponse(status, body);
  }

  private async getJson<T>(
    url: string,
    schema: z.ZodType<T>,
    params: QueryParams = [],
  ): Promise<T> {
    const target = new URL(url);
    for (const [key, value] of params) {
      target.searchParams.append(key, value);
    }
    const { status, body } = await this.send(target.toString(), {
      method: 'GET',
    });
    return this.decodeBody(status, body, schema);
  }

  private async postJson<T>(
    url: string,
    requestBody: unknown,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const { status, body } = await this.send(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    return this.decodeBody(status, body, schema);
  }

  private async postEmptySuccessJson(
    url: string,
    requestBody: unknown,
  ): Promise<void> {
    const { status, body } = await this.send(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    if (status >= 200 && status < 300) {
      return;
    }
    throw decodeErrorResponse(status, body);
  }

  private async postEmptySuccessWithoutBody(url: string): Promise<void> {
    // `:approvePlan` carries no request body; an explicit empty body sends
    // `Content-Length: 0`, which the server requires.
    const { status, body } = await this.send(url, { method: 'POST', body: '' });
    if (status >= 200 && status < 300) {
      return;
    }
    throw decodeErrorResponse(status, body);
  }
}
