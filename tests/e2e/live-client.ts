import { Client, DEFAULT_BASE_URL, loadApiKey } from '../../src/index.js';

/**
 * Build a client for the live suite from the environment.
 *
 * Reads `JULES_API_KEY`; `JULES_API_BASE_URL` optionally points the suite at a
 * non-production endpoint and otherwise defaults to the library base URL.
 */
export function buildLiveClient(): Client {
  const apiKey = loadApiKey();
  const baseUrl = Bun.env.JULES_API_BASE_URL ?? DEFAULT_BASE_URL;
  return new Client({ baseUrl, apiKey });
}
