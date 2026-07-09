/** Configuration for the env-gated live e2e suite. */
export interface LiveConfig {
  sourceRef: string;
  startingBranch: string;
  pollTimeoutMs: number;
  pollMaxBackoffMs: number;
  pollPlanInitialDelayMs: number;
  pollFinalInitialDelayMs: number;
}

/** Whether the live suite is enabled (a real API key is present). */
export const LIVE_ENABLED = Boolean(Bun.env.JULES_API_KEY);

/**
 * Build the live configuration.
 *
 * The source reference and starting branch are overridable so the suite can run
 * against a repository the configured key can access.
 */
export function liveConfig(): LiveConfig {
  return {
    sourceRef:
      Bun.env.JULES_E2E_SOURCE ?? 'sources/github/asterismhq/jls-api-ts',
    startingBranch: Bun.env.JULES_E2E_STARTING_BRANCH ?? 'main',
    pollTimeoutMs: 300_000,
    pollMaxBackoffMs: 30_000,
    pollPlanInitialDelayMs: 180_000,
    pollFinalInitialDelayMs: 540_000,
  };
}

/** An exponential backoff bounded by the config poll timeout. */
export function createBackoff(config: LiveConfig): {
  next: () => number | null;
} {
  const start = Date.now();
  let interval = 500;
  return {
    next() {
      if (Date.now() - start >= config.pollTimeoutMs) {
        return null;
      }
      const delay = Math.min(interval, config.pollMaxBackoffMs);
      interval = Math.min(interval * 2, config.pollMaxBackoffMs);
      return delay;
    },
  };
}
