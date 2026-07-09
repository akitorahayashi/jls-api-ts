import { describe, expect, test } from 'bun:test';

import {
  AutomationMode,
  automationModeSchema,
  isKnownAutomationMode,
} from './automation-mode.js';

describe('automation mode (open enum)', () => {
  test('decodes a known mode', () => {
    const decoded = automationModeSchema.parse('AUTO_CREATE_PR');
    expect(decoded).toBe(AutomationMode.AutoCreatePr);
    expect(isKnownAutomationMode(decoded)).toBe(true);
  });

  test('preserves an unknown mode instead of rejecting', () => {
    const decoded = automationModeSchema.parse('FUTURE_UNKNOWN_MODE');
    expect(decoded).toBe('FUTURE_UNKNOWN_MODE');
    expect(isKnownAutomationMode(decoded)).toBe(false);
  });
});
