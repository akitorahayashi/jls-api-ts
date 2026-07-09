import { describe, expect, test } from 'bun:test';

import { AutomationMode, isRepoLess } from '../../src/index.js';
import { buildLiveClient } from './live-client.js';
import { LIVE_ENABLED, liveConfig } from './live-config.js';
import {
  buildRepoLessSessionRequest,
  changeSetUnidiffPatches,
  pullRequestOutputs,
  repoLessPrompt,
  runSessionOption,
  runSessionRequest,
  SessionOption,
} from './session-run.js';

const live = test.skipIf(!LIVE_ENABLED);
const SESSION_TIMEOUT_MS = 1_800_000;

describe('live: session scenarios', () => {
  live(
    'run_fully_automated_session produces no pull request',
    async () => {
      const observation = await runSessionOption(
        buildLiveClient(),
        liveConfig(),
        SessionOption.NONE,
      );
      expect(observation.option.automationMode).toBe(
        AutomationMode.Unspecified,
      );
      expect(observation.option.requirePlanApproval).toBe(false);
      expect(pullRequestOutputs(observation.finalSession)).toHaveLength(0);
    },
    SESSION_TIMEOUT_MS,
  );

  live(
    'run_auto_create_pr_session produces a pull request',
    async () => {
      const observation = await runSessionOption(
        buildLiveClient(),
        liveConfig(),
        SessionOption.AUTO_CREATE_PR,
      );
      expect(observation.option.automationMode).toBe(
        AutomationMode.AutoCreatePr,
      );
      expect(
        pullRequestOutputs(observation.finalSession).length,
      ).toBeGreaterThan(0);
    },
    SESSION_TIMEOUT_MS,
  );

  live(
    'run_plan_approval_session approves the plan and creates no pull request',
    async () => {
      const observation = await runSessionOption(
        buildLiveClient(),
        liveConfig(),
        SessionOption.PLAN_APPROVAL,
      );
      expect(observation.approval.attempted).toBe(true);
      expect(observation.approval.succeeded).toBe(true);
      expect(pullRequestOutputs(observation.finalSession)).toHaveLength(0);
    },
    SESSION_TIMEOUT_MS,
  );

  live(
    'run_plan_approval_auto_create_pr_session approves the plan and creates a pull request',
    async () => {
      const observation = await runSessionOption(
        buildLiveClient(),
        liveConfig(),
        SessionOption.PLAN_APPROVAL_AUTO_CREATE_PR,
      );
      expect(observation.approval.attempted).toBe(true);
      expect(observation.approval.succeeded).toBe(true);
      expect(
        pullRequestOutputs(observation.finalSession).length,
      ).toBeGreaterThan(0);
    },
    SESSION_TIMEOUT_MS,
  );

  live(
    'run_repoless_session omits source context and emits a patch',
    async () => {
      const config = liveConfig();
      const client = buildLiveClient();
      const request = buildRepoLessSessionRequest(SessionOption.NONE);
      const observation = await runSessionRequest(
        client,
        config,
        SessionOption.NONE,
        request,
      );

      expect(observation.createdSession.sourceContext).toBeUndefined();
      const finalContext = observation.finalSession.sourceContext;
      expect(finalContext === undefined || isRepoLess(finalContext)).toBe(true);
      expect(observation.finalSession.prompt as string).toBe(repoLessPrompt);

      const patches = changeSetUnidiffPatches(observation.finalSession);
      expect(patches.length).toBeGreaterThan(0);
      expect(patches[0]).toContain('e2e-repoless-output-contract.txt');
      expect(patches[0]).toContain('+e2e');
    },
    SESSION_TIMEOUT_MS,
  );
});
