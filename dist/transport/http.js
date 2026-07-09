import { DEFAULT_TIMEOUT_MS } from '../config.js';
import { ApiContractViolationError, TransportError, ValidationError, } from '../errors.js';
import { activitySchema, } from '../models/activities/activity.js';
import { activityListPageSchema, sessionListPageSchema, sourceListPageSchema, } from '../models/pagination.js';
import { createSessionRequestBody, sendMessageBody, } from '../models/sessions/request.js';
import { sessionSchema } from '../models/sessions/session.js';
import { sourceSchema } from '../models/sources/source.js';
import { decodeErrorResponse } from './error-decode.js';
import * as path from './path.js';
function paginationParams(size, pageToken) {
    const params = [];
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
    baseUrl;
    apiKey;
    timeoutMs;
    constructor(config) {
        const baseUrl = config.baseUrl.replace(/\/+$/, '');
        if (baseUrl.endsWith('/v1alpha')) {
            throw new ValidationError(`base URL must exclude the /v1alpha version prefix (the transport appends it): ${config.baseUrl}`);
        }
        try {
            new Headers({ 'x-goog-api-key': config.apiKey });
        }
        catch (error) {
            throw new ValidationError(`invalid API key value: ${error.message}`);
        }
        this.baseUrl = baseUrl;
        this.apiKey = config.apiKey;
        this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    }
    async listSources(filter, size, pageToken) {
        const params = paginationParams(size, pageToken);
        if (filter !== undefined) {
            params.push(['filter', filter]);
        }
        return this.getJson(path.sourcesListPath(this.baseUrl), sourceListPageSchema, params);
    }
    async getSource(name) {
        return this.getJson(path.sourcePath(this.baseUrl, name), sourceSchema);
    }
    async listSessions(size, pageToken) {
        return this.getJson(path.sessionsListPath(this.baseUrl), sessionListPageSchema, paginationParams(size, pageToken));
    }
    async getSession(name) {
        return this.getJson(path.sessionPath(this.baseUrl, name), sessionSchema);
    }
    async createSession(request) {
        return this.postJson(path.sessionsCreatePath(this.baseUrl), createSessionRequestBody(request), sessionSchema);
    }
    async sendMessage(name, prompt) {
        await this.postEmptySuccessJson(path.sendMessagePath(this.baseUrl, name), sendMessageBody(prompt));
    }
    async approvePlan(name) {
        await this.postEmptySuccessWithoutBody(path.approvePlanPath(this.baseUrl, name));
    }
    async listActivities(session, size, pageToken) {
        return this.getJson(path.activitiesListPath(this.baseUrl, session), activityListPageSchema, paginationParams(size, pageToken));
    }
    async getActivity(name) {
        return this.getJson(path.activityPath(this.baseUrl, name), activitySchema);
    }
    async send(url, init) {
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
        }
        catch (error) {
            throw new TransportError(error.message, { cause: error });
        }
    }
    decodeBody(status, body, schema) {
        if (status >= 200 && status < 300) {
            let parsed;
            try {
                parsed = JSON.parse(body);
            }
            catch (error) {
                throw new ApiContractViolationError(status, body, `JSON parse: ${error.message}`);
            }
            const result = schema.safeParse(parsed);
            if (!result.success) {
                throw new ApiContractViolationError(status, body, result.error.message);
            }
            return result.data;
        }
        throw decodeErrorResponse(status, body);
    }
    async getJson(url, schema, params = []) {
        const target = new URL(url);
        for (const [key, value] of params) {
            target.searchParams.append(key, value);
        }
        const { status, body } = await this.send(target.toString(), {
            method: 'GET',
        });
        return this.decodeBody(status, body, schema);
    }
    async postJson(url, requestBody, schema) {
        const { status, body } = await this.send(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(requestBody),
        });
        return this.decodeBody(status, body, schema);
    }
    async postEmptySuccessJson(url, requestBody) {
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
    async postEmptySuccessWithoutBody(url) {
        // `:approvePlan` carries no request body; an explicit empty body sends
        // `Content-Length: 0`, which the server requires.
        const { status, body } = await this.send(url, { method: 'POST', body: '' });
        if (status >= 200 && status < 300) {
            return;
        }
        throw decodeErrorResponse(status, body);
    }
}
