export {
  type EnvProvider,
  loadApiKey,
  processEnvProvider,
} from './auth/env-provider.js';
export { Client } from './client.js';
export {
  type ClientConfig,
  DEFAULT_BASE_URL,
  DEFAULT_TIMEOUT_MS,
} from './config.js';
export {
  ApiContractViolationError,
  ApiError,
  type ApiErrorBody,
  type ApiErrorResponse,
  ClientError,
  TransportError,
  ValidationError,
} from './errors.js';
export type {
  Activity,
  ActivityEvent,
} from './models/activities/activity.js';
export type {
  Artifact,
  BashOutput,
  ChangeSet,
  ChangeSetChanges,
  GitPatch,
  Media,
} from './models/activities/artifact.js';
export type {
  AgentMessaged,
  Plan,
  PlanApproved,
  PlanGenerated,
  PlanStep,
  ProgressUpdated,
  SessionCompleted,
  SessionFailed,
  UserMessaged,
} from './models/activities/event.js';
export { type ActivityName, activityName } from './models/activities/name.js';
export type { UnknownVariant } from './models/flattened-union.js';
export {
  type ActivityListPage,
  type PageSize,
  pageSize,
  type SessionListPage,
  type SourceListPage,
} from './models/pagination.js';
export {
  AutomationMode,
  isKnownAutomationMode,
  type KnownAutomationMode,
} from './models/sessions/automation-mode.js';
export { type SessionName, sessionName } from './models/sessions/name.js';
export type {
  PullRequest,
  SessionOutput,
} from './models/sessions/output.js';
export { type Prompt, prompt } from './models/sessions/prompt.js';
export {
  type CreateSessionOptions,
  type CreateSessionRequest,
  createSessionRequest,
} from './models/sessions/request.js';
export type { Session } from './models/sessions/session.js';
export {
  type GitHubRepoContext,
  githubRepoContextOf,
  githubSourceContext,
  isRepoLess,
  type SourceContext,
  type SourceContextDetail,
} from './models/sessions/source-context.js';
export {
  type StartingBranch,
  startingBranch,
} from './models/sessions/starting-branch.js';
export {
  isKnownSessionState,
  type KnownSessionState,
  SessionState,
} from './models/sessions/state.js';
export { type Title, title } from './models/sessions/title.js';
export type {
  GitHubBranch,
  GitHubRepo,
} from './models/sources/github-repo.js';
export { type SourceName, sourceName } from './models/sources/name.js';
export type { Source, SourceDetail } from './models/sources/source.js';
