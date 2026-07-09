import { describe, expect, test } from 'bun:test';

import { pageSize, type Session, sourceName } from '../../src/index.js';
import { buildLiveClient } from './live-client.js';
import { LIVE_ENABLED, type LiveConfig, liveConfig } from './live-config.js';
import {
  collectAllActivities,
  collectAllPages,
  runSessionOption,
  SessionOption,
  startupPrompt,
} from './session-run.js';

const live = test.skipIf(!LIVE_ENABLED);
const VALIDATE_TIMEOUT_MS = 120_000;
const PAGINATE_TIMEOUT_MS = 1_800_000;

async function listAllSessions(
  client: ReturnType<typeof buildLiveClient>,
  config: LiveConfig,
): Promise<Session[]> {
  return collectAllPages<Session>(config, 'list_sessions', async (token) => {
    const page = await client.listSessions(pageSize(100), token);
    return { items: page.sessions, nextPageToken: page.nextPageToken };
  });
}

function matchesStartup(session: Session, config: LiveConfig): boolean {
  return (
    session.state === 'COMPLETED' &&
    session.prompt === startupPrompt &&
    session.sourceContext?.source === config.sourceRef
  );
}

describe('live: configuration and pagination', () => {
  live(
    'validate_api_configuration reads the source and lists sessions',
    async () => {
      const config = liveConfig();
      const client = buildLiveClient();

      const source = await client.getSource(sourceName(config.sourceRef));
      expect(source.name as string).toBe(config.sourceRef);

      const page = await client.listSessions(pageSize(1));
      expect(
        page.sessions.every((session) => session.name.startsWith('sessions/')),
      ).toBe(true);
    },
    VALIDATE_TIMEOUT_MS,
  );

  live(
    'paginate_existing_sessions collects activities for startup sessions',
    async () => {
      const config = liveConfig();
      const client = buildLiveClient();

      let startup = (await listAllSessions(client, config)).filter((session) =>
        matchesStartup(session, config),
      );
      if (startup.length === 0) {
        await runSessionOption(client, config, SessionOption.NONE);
        startup = (await listAllSessions(client, config)).filter((session) =>
          matchesStartup(session, config),
        );
      }
      expect(startup.length).toBeGreaterThan(0);

      for (const session of startup.slice(0, 3)) {
        const activities = await collectAllActivities(
          client,
          config,
          session.name,
        );
        expect(activities.length).toBeGreaterThan(0);
      }
    },
    PAGINATE_TIMEOUT_MS,
  );
});
