import { AutomationMode } from './automation-mode.js';
import type { Prompt } from './prompt.js';
import { type SourceContext } from './source-context.js';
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
export declare function createSessionRequest(options: CreateSessionOptions): CreateSessionRequest;
/** Map a create request to the documented wire body shape. */
export declare function createSessionRequestBody(request: CreateSessionRequest): Record<string, unknown>;
/** Wire body for `sessions.sendMessage`. */
export declare function sendMessageBody(prompt: Prompt): Record<string, unknown>;
