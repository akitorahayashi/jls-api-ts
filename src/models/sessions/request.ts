import { AutomationMode } from './automation-mode.js';
import type { Prompt } from './prompt.js';
import { type SourceContext, sourceContextToWire } from './source-context.js';
import type { Title } from './title.js';

/**
 * A validated request to create a session.
 *
 * Omit `sourceContext` to create a repo-less session. `requirePlanApproval` and
 * `automationMode` are input-only.
 */
export interface CreateSessionRequest {
  prompt: Prompt;
  sourceContext?: SourceContext;
  title?: Title;
  requirePlanApproval: boolean;
  automationMode: AutomationMode;
}

/** Options accepted by {@link createSessionRequest}. */
export interface CreateSessionOptions {
  prompt: Prompt;
  sourceContext?: SourceContext;
  title?: Title;
  requirePlanApproval?: boolean;
  automationMode?: AutomationMode;
}

/** Construct a {@link CreateSessionRequest}, applying input-field defaults. */
export function createSessionRequest(
  options: CreateSessionOptions,
): CreateSessionRequest {
  const request: CreateSessionRequest = {
    prompt: options.prompt,
    requirePlanApproval: options.requirePlanApproval ?? false,
    automationMode: options.automationMode ?? AutomationMode.Unspecified,
  };
  if (options.sourceContext !== undefined) {
    request.sourceContext = options.sourceContext;
  }
  if (options.title !== undefined) {
    request.title = options.title;
  }
  return request;
}

/** Map a create request to the documented wire body shape. */
export function createSessionRequestBody(
  request: CreateSessionRequest,
): Record<string, unknown> {
  const body: Record<string, unknown> = { prompt: request.prompt };
  if (request.sourceContext !== undefined) {
    body.sourceContext = sourceContextToWire(request.sourceContext);
  }
  if (request.title !== undefined) {
    body.title = request.title;
  }
  if (request.requirePlanApproval) {
    body.requirePlanApproval = true;
  }
  if (request.automationMode !== AutomationMode.Unspecified) {
    body.automationMode = request.automationMode;
  }
  return body;
}

/** Wire body for `sessions.sendMessage`. */
export function sendMessageBody(prompt: Prompt): Record<string, unknown> {
  return { prompt };
}
