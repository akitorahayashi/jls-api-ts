import { z } from 'zod';
/**
 * Known session automation modes.
 *
 * An open enum: unknown additive server values are preserved as their raw
 * string rather than rejected. When the mode is unspecified the server applies
 * its default, so a create request omits the field.
 */
export declare const AutomationMode: {
    readonly Unspecified: "AUTOMATION_MODE_UNSPECIFIED";
    readonly AutoCreatePr: "AUTO_CREATE_PR";
};
export type KnownAutomationMode = (typeof AutomationMode)[keyof typeof AutomationMode];
export type AutomationMode = KnownAutomationMode | (string & {});
/** Whether a decoded automation mode is one this client version recognizes. */
export declare function isKnownAutomationMode(value: string): value is KnownAutomationMode;
export declare const automationModeSchema: z.ZodType<AutomationMode>;
