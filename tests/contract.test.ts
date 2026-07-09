import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { z } from 'zod';

import { apiErrorResponseSchema } from '../src/errors.js';
import { activitySchema } from '../src/models/activities/activity.js';
import {
  activityListPageSchema,
  sessionListPageSchema,
  sourceListPageSchema,
} from '../src/models/pagination.js';
import { AutomationMode } from '../src/models/sessions/automation-mode.js';
import { prompt } from '../src/models/sessions/prompt.js';
import {
  createSessionRequest,
  createSessionRequestBody,
  sendMessageBody,
} from '../src/models/sessions/request.js';
import { sessionSchema } from '../src/models/sessions/session.js';
import { githubSourceContext } from '../src/models/sessions/source-context.js';
import { startingBranch } from '../src/models/sessions/starting-branch.js';
import { title } from '../src/models/sessions/title.js';
import { sourceName } from '../src/models/sources/name.js';
import { sourceSchema } from '../src/models/sources/source.js';

const FIXTURES_ROOT = join(
  import.meta.dir,
  '..',
  'vendor',
  'jls-api-con',
  'fixtures',
);

// Fixture directories whose files are server responses the client must decode.
const RESPONSE_DECODERS: Record<string, z.ZodType> = {
  session: sessionSchema,
  'session-list': sessionListPageSchema,
  source: sourceSchema,
  'source-list': sourceListPageSchema,
  activity: activitySchema,
  'activity-list': activityListPageSchema,
  error: apiErrorResponseSchema,
};

// Fixture directories whose files are request bodies the client must produce.
const REQUEST_DIRS = ['create-session-request', 'send-message-request'];

/** Reproduce a documented request body from the public constructors. */
function requestWire(dir: string, scenario: string): unknown {
  if (dir === 'create-session-request' && scenario === 'repo-backed') {
    return createSessionRequestBody(
      createSessionRequest({
        prompt: prompt('Fix the bug'),
        sourceContext: githubSourceContext(
          sourceName('sources/github/o/r'),
          startingBranch('main'),
        ),
        title: title('Fix the bug'),
        requirePlanApproval: true,
        automationMode: AutomationMode.AutoCreatePr,
      }),
    );
  }
  if (dir === 'create-session-request' && scenario === 'repoless') {
    return createSessionRequestBody(
      createSessionRequest({ prompt: prompt('Prototype a standalone script') }),
    );
  }
  if (dir === 'send-message-request' && scenario === 'basic') {
    return sendMessageBody(prompt('Please also update the changelog'));
  }
  return undefined;
}

function fixtureDirs(): string[] {
  return readdirSync(FIXTURES_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function jsonFiles(dir: string): string[] {
  return readdirSync(join(FIXTURES_ROOT, dir))
    .filter((file) => file.endsWith('.json'))
    .sort();
}

describe('contract conformance against vendor/jls-api-con', () => {
  test('every fixture directory is classified', () => {
    const classified = new Set([
      ...Object.keys(RESPONSE_DECODERS),
      ...REQUEST_DIRS,
    ]);
    const unclassified = fixtureDirs().filter((dir) => !classified.has(dir));
    expect(unclassified).toEqual([]);
  });

  test('response fixtures decode into owning schemas', () => {
    for (const [dir, schema] of Object.entries(RESPONSE_DECODERS)) {
      const files = jsonFiles(dir);
      expect(
        files.length,
        `response directory \`${dir}\` has no fixtures`,
      ).toBeGreaterThan(0);
      for (const file of files) {
        const content = readFileSync(join(FIXTURES_ROOT, dir, file), 'utf8');
        const result = schema.safeParse(JSON.parse(content));
        if (!result.success) {
          throw new Error(
            `${dir}/${file} does not decode as \`${dir}\`: ${result.error.message}`,
          );
        }
      }
    }
  });

  test('request fixtures match the serialized wire shape', () => {
    for (const dir of REQUEST_DIRS) {
      const files = jsonFiles(dir);
      expect(
        files.length,
        `request directory \`${dir}\` has no fixtures`,
      ).toBeGreaterThan(0);
      for (const file of files) {
        const scenario = file.replace(/\.json$/, '');
        const expectedBody = JSON.parse(
          readFileSync(join(FIXTURES_ROOT, dir, file), 'utf8'),
        );
        const actual = requestWire(dir, scenario);
        if (actual === undefined) {
          throw new Error(
            `no request builder mapped for \`${dir}/${scenario}\``,
          );
        }
        expect(actual).toEqual(expectedBody);
      }
    }
  });
});
