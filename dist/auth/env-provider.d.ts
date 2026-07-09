/** A seam over environment variable lookups. */
export interface EnvProvider {
    get(key: string): string | undefined;
}
/** Reads from the host process environment (Node.js and Bun). */
export declare const processEnvProvider: EnvProvider;
/**
 * Load the Jules API key from the given environment provider.
 *
 * Throws {@link ValidationError} when the variable is missing or empty.
 */
export declare function loadApiKey(env?: EnvProvider): string;
