import {
  type Activity,
  type ActivityName,
  ApiError,
  AutomationMode,
  type Client,
  type CreateSessionRequest,
  createSessionRequest,
  githubSourceContext,
  type PullRequest,
  pageSize,
  prompt,
  type Session,
  type SessionName,
  SessionState,
  sourceName,
  startingBranch,
  TransportError,
} from '../../src/index.js';
import { createBackoff, type LiveConfig } from './live-config.js';

const STARTUP_PROMPT =
  'In the repository root, create a new file e2e-startup-option-contract.txt with exact content: e2e';
const REPO_LESS_PROMPT =
  'Create a new file named e2e-repoless-output-contract.txt with exact content: e2e';

export const startupPrompt = STARTUP_PROMPT;
export const repoLessPrompt = REPO_LESS_PROMPT;

const PAGE_SIZE = pageSize(100);

/** A session automation configuration exercised by the live scenarios. */
export interface SessionOption {
  requirePlanApproval: boolean;
  automationMode: AutomationMode;
}

export const SessionOption = {
  NONE: {
    requirePlanApproval: false,
    automationMode: AutomationMode.Unspecified,
  },
  AUTO_CREATE_PR: {
    requirePlanApproval: false,
    automationMode: AutomationMode.AutoCreatePr,
  },
  PLAN_APPROVAL: {
    requirePlanApproval: true,
    automationMode: AutomationMode.Unspecified,
  },
  PLAN_APPROVAL_AUTO_CREATE_PR: {
    requirePlanApproval: true,
    automationMode: AutomationMode.AutoCreatePr,
  },
} as const satisfies Record<string, SessionOption>;

export interface ApprovalObservation {
  attempted: boolean;
  succeeded: boolean;
}

export interface SessionRunObservation {
  option: SessionOption;
  sessionName: SessionName;
  createdSession: Session;
  finalSession: Session;
  approval: ApprovalObservation;
}

const TERMINAL_OR_FEEDBACK: readonly string[] = [
  SessionState.Completed,
  SessionState.Failed,
  SessionState.Paused,
  SessionState.AwaitingUserFeedback,
];

function isRetryable(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.isQuotaExceeded();
  }
  return error instanceof TransportError;
}

const sleep = (ms: number): Promise<void> => Bun.sleep(ms);

export function pullRequestOutputs(session: Session): PullRequest[] {
  return session.outputs
    .filter((output) => output.kind === 'pullRequest')
    .map((output) => output.pullRequest);
}

export function changeSetUnidiffPatches(session: Session): string[] {
  const patches: string[] = [];
  for (const output of session.outputs) {
    if (
      output.kind === 'changeSet' &&
      output.changeSet.changes.kind === 'gitPatch'
    ) {
      patches.push(output.changeSet.changes.gitPatch.unidiffPatch);
    }
  }
  return patches;
}

export function buildSessionRequest(
  config: LiveConfig,
  option: SessionOption,
): CreateSessionRequest {
  return createSessionRequest({
    prompt: prompt(STARTUP_PROMPT),
    sourceContext: githubSourceContext(
      sourceName(config.sourceRef),
      startingBranch(config.startingBranch),
    ),
    requirePlanApproval: option.requirePlanApproval,
    automationMode: option.automationMode,
  });
}

export function buildRepoLessSessionRequest(
  option: SessionOption,
): CreateSessionRequest {
  return createSessionRequest({
    prompt: prompt(REPO_LESS_PROMPT),
    requirePlanApproval: option.requirePlanApproval,
    automationMode: option.automationMode,
  });
}

export async function collectAllPages<T>(
  config: LiveConfig,
  context: string,
  fetchPage: (
    token: string | undefined,
  ) => Promise<{ items: T[]; nextPageToken?: string }>,
): Promise<T[]> {
  const items: T[] = [];
  const seen = new Set<string>();
  let token: string | undefined;

  for (;;) {
    const backoff = createBackoff(config);
    let page: { items: T[]; nextPageToken?: string };
    for (;;) {
      try {
        page = await fetchPage(token);
        break;
      } catch (error) {
        if (!isRetryable(error)) {
          throw new Error(`${context} failed: ${(error as Error).message}`);
        }
        const delay = backoff.next();
        if (delay === null) {
          throw new Error(`timed out retrying ${context}`);
        }
        await sleep(delay);
      }
    }

    items.push(...page.items);
    token =
      page.nextPageToken && page.nextPageToken.length > 0
        ? page.nextPageToken
        : undefined;
    if (token === undefined) {
      break;
    }
    if (seen.has(token)) {
      throw new Error(`detected repeated page token for ${context}: ${token}`);
    }
    seen.add(token);
  }

  return items;
}

export async function collectAllActivities(
  client: Client,
  config: LiveConfig,
  session: SessionName,
): Promise<Activity[]> {
  const names = await collectAllPages<ActivityName>(
    config,
    `list_activities for ${session}`,
    async (token) => {
      const page = await client.listActivities(session, PAGE_SIZE, token);
      return {
        items: page.activities.map((activity) => activity.name),
        nextPageToken: page.nextPageToken,
      };
    },
  );

  const activities: Activity[] = [];
  for (const name of names) {
    activities.push(await client.getActivity(name));
  }
  return activities;
}

async function waitForState(
  client: Client,
  config: LiveConfig,
  session: SessionName,
  expected: string,
  terminal: readonly string[],
  initialDelayMs: number,
): Promise<Session> {
  await sleep(initialDelayMs);
  const backoff = createBackoff(config);
  for (;;) {
    let current: Session;
    try {
      current = await client.getSession(session);
    } catch (error) {
      if (!isRetryable(error)) {
        throw new Error(
          `get_session failed while waiting for state: ${(error as Error).message}`,
        );
      }
      const delay = backoff.next();
      if (delay === null) {
        throw new Error(
          `timed out waiting for state ${expected} on ${session}`,
        );
      }
      await sleep(delay);
      continue;
    }
    if (current.state === expected) {
      return current;
    }
    if (current.state !== undefined && terminal.includes(current.state)) {
      throw new Error(
        `session reached terminal state ${current.state} before ${expected} on ${session}`,
      );
    }
    const delay = backoff.next();
    if (delay === null) {
      throw new Error(`timed out waiting for state ${expected} on ${session}`);
    }
    await sleep(delay);
  }
}

async function waitForFinalSession(
  client: Client,
  config: LiveConfig,
  session: SessionName,
  expectPullRequest: boolean,
  initialDelayMs: number,
): Promise<Session> {
  await sleep(initialDelayMs);
  const backoff = createBackoff(config);
  for (;;) {
    let current: Session;
    try {
      current = await client.getSession(session);
    } catch (error) {
      if (!isRetryable(error)) {
        throw new Error(
          `get_session failed while waiting for final state: ${(error as Error).message}`,
        );
      }
      const delay = backoff.next();
      if (delay === null) {
        throw new Error(`timed out waiting for final state on ${session}`);
      }
      await sleep(delay);
      continue;
    }
    if (
      current.state !== undefined &&
      TERMINAL_OR_FEEDBACK.includes(current.state)
    ) {
      return current;
    }
    if (expectPullRequest && pullRequestOutputs(current).length > 0) {
      return current;
    }
    const delay = backoff.next();
    if (delay === null) {
      throw new Error(`timed out waiting for final state on ${session}`);
    }
    await sleep(delay);
  }
}

export async function runSessionOption(
  client: Client,
  config: LiveConfig,
  option: SessionOption,
): Promise<SessionRunObservation> {
  return runSessionRequest(
    client,
    config,
    option,
    buildSessionRequest(config, option),
  );
}

export async function runSessionRequest(
  client: Client,
  config: LiveConfig,
  option: SessionOption,
  request: CreateSessionRequest,
): Promise<SessionRunObservation> {
  const createdSession = await client.createSession(request);
  const sessionName = createdSession.name;
  const expectPullRequest =
    option.automationMode === AutomationMode.AutoCreatePr;

  let approval: ApprovalObservation = { attempted: false, succeeded: false };
  if (option.requirePlanApproval) {
    await waitForState(
      client,
      config,
      sessionName,
      SessionState.AwaitingPlanApproval,
      [SessionState.Completed, SessionState.Failed],
      config.pollPlanInitialDelayMs,
    );
    await client.approvePlan(sessionName);
    approval = { attempted: true, succeeded: true };
  }

  const finalSession = await waitForFinalSession(
    client,
    config,
    sessionName,
    expectPullRequest,
    config.pollFinalInitialDelayMs,
  );

  return { option, sessionName, createdSession, finalSession, approval };
}
