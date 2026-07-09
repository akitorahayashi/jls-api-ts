/**
 * Default Jules API base URL.
 *
 * Excludes the `/v1alpha` version prefix; the transport layer appends it.
 */
export declare const DEFAULT_BASE_URL = "https://jules.googleapis.com";
/** Default per-request timeout in milliseconds. */
export declare const DEFAULT_TIMEOUT_MS = 30000;
/** Configuration for a {@link Client}. */
export interface ClientConfig {
    /** API origin without the `/v1alpha` version prefix; the transport appends it. */
    baseUrl: string;
    /** Per-request timeout in milliseconds. Defaults to {@link DEFAULT_TIMEOUT_MS}. */
    timeoutMs?: number;
    apiKey: string;
}
