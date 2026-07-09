import { AutomationMode } from './automation-mode.js';
import { sourceContextToWire } from './source-context.js';
/** Construct a {@link CreateSessionRequest}, applying input-field defaults. */
export function createSessionRequest(options) {
    const request = {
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
export function createSessionRequestBody(request) {
    const body = { prompt: request.prompt };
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
export function sendMessageBody(prompt) {
    return { prompt };
}
