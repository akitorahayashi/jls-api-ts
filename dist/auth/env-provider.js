import { ValidationError } from '../errors.js';
const ENV_VAR = 'JULES_API_KEY';
/** Reads from the host process environment (Node.js and Bun). */
export const processEnvProvider = {
    get(key) {
        const env = globalThis.process?.env;
        return env?.[key];
    },
};
/**
 * Load the Jules API key from the given environment provider.
 *
 * Throws {@link ValidationError} when the variable is missing or empty.
 */
export function loadApiKey(env = processEnvProvider) {
    const value = env.get(ENV_VAR);
    if (value === undefined) {
        throw new ValidationError(`${ENV_VAR} environment variable is required`);
    }
    if (value.length === 0) {
        throw new ValidationError(`${ENV_VAR} is set but empty`);
    }
    return value;
}
