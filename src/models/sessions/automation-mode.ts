import { z } from 'zod';

/**
 * Known session automation modes.
 *
 * An open enum: unknown additive server values are preserved as their raw
 * string rather than rejected. When the mode is unspecified the server applies
 * its default, so a create request omits the field.
 */
export const AutomationMode = {
  Unspecified: 'AUTOMATION_MODE_UNSPECIFIED',
  AutoCreatePr: 'AUTO_CREATE_PR',
} as const;

export type KnownAutomationMode =
  (typeof AutomationMode)[keyof typeof AutomationMode];

export type AutomationMode = KnownAutomationMode | (string & {});

const knownModes: readonly string[] = Object.values(AutomationMode);

/** Whether a decoded automation mode is one this client version recognizes. */
export function isKnownAutomationMode(
  value: string,
): value is KnownAutomationMode {
  return knownModes.includes(value);
}

export const automationModeSchema: z.ZodType<AutomationMode> = z.string();
