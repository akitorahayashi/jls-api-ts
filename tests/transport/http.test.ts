import { describe, expect, test } from 'bun:test';

import { Client } from '../../src/client.js';
import {
  ApiContractViolationError,
  ApiError,
  TransportError,
  ValidationError,
} from '../../src/errors.js';
import { pageSize } from '../../src/models/pagination.js';
import { sessionName } from '../../src/models/sessions/name.js';
import { prompt } from '../../src/models/sessions/prompt.js';
import { createSessionRequest } from '../../src/models/sessions/request.js';
import { githubSourceContext } from '../../src/models/sessions/source-context.js';
import { startingBranch } from '../../src/models/sessions/starting-branch.js';
import { sourceName } from '../../src/models/sources/name.js';

interface Recorded {
  method: string;
  path: string;
  query: URLSearchParams;
  headers: Headers;
  body: string;
}

type Respond = (request: {
  method: string;
  url: URL;
  body: string;
}) => Response | Promise<Response>;

async function withServer(
  respond: Respond,
  run: (baseUrl: string, recorded: Recorded[]) => Promise<void>,
): Promise<void> {
  const recorded: Recorded[] = [];
  const server = Bun.serve({
    port: 0,
    async fetch(request) {
      const url = new URL(request.url);
      const body = await request.text();
      recorded.push({
        method: request.method,
        path: url.pathname,
        query: url.searchParams,
        headers: request.headers,
        body,
      });
      return respond({ method: request.method, url, body });
    },
  });
  try {
    await run(`http://localhost:${server.port}`, recorded);
  } finally {
    server.stop(true);
  }
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

const SOURCE_BODY = {
  name: 'sources/github/owner/repo',
  source: {
    githubRepo: {
      owner: 'owner',
      repo: 'repo',
      isPrivate: false,
      defaultBranch: { displayName: 'main' },
      branches: [],
    },
  },
};

describe('transport request shape', () => {
  test('getSource builds a literal-slash path and sends the api key header', async () => {
    await withServer(
      () => jsonResponse(SOURCE_BODY),
      async (baseUrl, recorded) => {
        const client = new Client({ baseUrl, apiKey: 'test-key' });
        const source = await client.getSource(
          sourceName('sources/github/owner/repo'),
        );
        expect(source.name as string).toBe('sources/github/owner/repo');
        expect(recorded[0]?.path).toBe('/v1alpha/sources/github/owner/repo');
        expect(recorded[0]?.headers.get('x-goog-api-key')).toBe('test-key');
      },
    );
  });

  test('listSources sends pageSize, pageToken, and filter query params', async () => {
    await withServer(
      () => jsonResponse({ sources: [] }),
      async (baseUrl, recorded) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        await client.listSources('owner:me', pageSize(50), 'tok');
        expect(recorded[0]?.query.get('pageSize')).toBe('50');
        expect(recorded[0]?.query.get('pageToken')).toBe('tok');
        expect(recorded[0]?.query.get('filter')).toBe('owner:me');
      },
    );
  });

  test('createSession posts the wire body and decodes the session', async () => {
    await withServer(
      () =>
        jsonResponse({
          name: 'sessions/new',
          prompt: 'Fix the bug',
          state: 'QUEUED',
        }),
      async (baseUrl, recorded) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        const session = await client.createSession(
          createSessionRequest({
            prompt: prompt('Fix the bug'),
            sourceContext: githubSourceContext(
              sourceName('sources/github/o/r'),
              startingBranch('main'),
            ),
          }),
        );
        expect(session.name as string).toBe('sessions/new');
        expect(recorded[0]?.method).toBe('POST');
        expect(recorded[0]?.path).toBe('/v1alpha/sessions');
        expect(JSON.parse(recorded[0]?.body ?? '')).toEqual({
          prompt: 'Fix the bug',
          sourceContext: {
            source: 'sources/github/o/r',
            githubRepoContext: { startingBranch: 'main' },
          },
        });
      },
    );
  });
});

describe('empty-body success responses', () => {
  test('sendMessage resolves on a 2xx empty body and posts the prompt', async () => {
    await withServer(
      () => new Response('', { status: 200 }),
      async (baseUrl, recorded) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        await client.sendMessage(sessionName('sessions/s1'), prompt('hello'));
        expect(recorded[0]?.path).toBe('/v1alpha/sessions/s1:sendMessage');
        expect(JSON.parse(recorded[0]?.body ?? '')).toEqual({
          prompt: 'hello',
        });
      },
    );
  });

  test('approvePlan resolves on a 2xx empty body', async () => {
    await withServer(
      () => new Response('', { status: 200 }),
      async (baseUrl, recorded) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        await client.approvePlan(sessionName('sessions/s1'));
        expect(recorded[0]?.path).toBe('/v1alpha/sessions/s1:approvePlan');
        expect(recorded[0]?.method).toBe('POST');
      },
    );
  });
});

describe('error classification', () => {
  test('a non-2xx AIP-193 body becomes an ApiError', async () => {
    const errorBody = {
      error: {
        code: 404,
        message: 'Source not found',
        status: 'NOT_FOUND',
        details: [],
      },
    };
    await withServer(
      () => jsonResponse(errorBody, 404),
      async (baseUrl) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        let caught: unknown;
        try {
          await client.getSource(sourceName('sources/github/o/r'));
        } catch (error) {
          caught = error;
        }
        expect(caught).toBeInstanceOf(ApiError);
        expect((caught as ApiError).code).toBe(404);
      },
    );
  });

  test('a 2xx body that is not valid JSON is a contract violation', async () => {
    await withServer(
      () => new Response('not json', { status: 200 }),
      async (baseUrl) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        await expect(
          client.getSource(sourceName('sources/github/o/r')),
        ).rejects.toBeInstanceOf(ApiContractViolationError);
      },
    );
  });

  test('a 2xx body that fails schema decode is a contract violation', async () => {
    await withServer(
      () => jsonResponse({ unexpected: true }),
      async (baseUrl) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        await expect(
          client.getSource(sourceName('sources/github/o/r')),
        ).rejects.toBeInstanceOf(ApiContractViolationError);
      },
    );
  });

  test('a non-2xx non-JSON body is a contract violation', async () => {
    await withServer(
      () => new Response('Internal Server Error', { status: 500 }),
      async (baseUrl) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        await expect(
          client.getSession(sessionName('sessions/s1')),
        ).rejects.toBeInstanceOf(ApiContractViolationError);
      },
    );
  });

  test('a request that exceeds the timeout is a transport error', async () => {
    await withServer(
      async () => {
        await Bun.sleep(200);
        return jsonResponse({});
      },
      async (baseUrl) => {
        const client = new Client({ baseUrl, apiKey: 'k', timeoutMs: 30 });
        await expect(
          client.getSession(sessionName('sessions/s1')),
        ).rejects.toBeInstanceOf(TransportError);
      },
    );
  });
});

describe('configuration validation', () => {
  test('a base URL carrying the version prefix is rejected', () => {
    expect(
      () =>
        new Client({
          baseUrl: 'https://jules.googleapis.com/v1alpha',
          apiKey: 'k',
        }),
    ).toThrow(ValidationError);
    expect(
      () =>
        new Client({
          baseUrl: 'https://jules.googleapis.com/v1alpha/',
          apiKey: 'k',
        }),
    ).toThrow(ValidationError);
  });
});

describe('pagination iteration', () => {
  test('streamSessions follows pages until the token is absent', async () => {
    await withServer(
      ({ url }) => {
        const token = url.searchParams.get('pageToken');
        if (token === 'p2') {
          return jsonResponse({
            sessions: [{ name: 'sessions/s2', prompt: 'b' }],
          });
        }
        return jsonResponse({
          sessions: [{ name: 'sessions/s1', prompt: 'a' }],
          nextPageToken: 'p2',
        });
      },
      async (baseUrl) => {
        const client = new Client({ baseUrl, apiKey: 'k' });
        const names: string[] = [];
        for await (const session of client.streamSessions()) {
          names.push(session.name);
        }
        expect(names).toEqual(['sessions/s1', 'sessions/s2']);
      },
    );
  });
});
