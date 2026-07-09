/**
 * Resource-name path construction for Jules API endpoints.
 *
 * Resource names are inserted verbatim: `sources/**` slashes remain literal path
 * segments and are never percent-encoded, and custom verbs use a trailing
 * `:verb` suffix. The `/v1alpha` version prefix is appended here.
 */
export function sourcePath(baseUrl, name) {
    return `${baseUrl}/v1alpha/${name}`;
}
export function sourcesListPath(baseUrl) {
    return `${baseUrl}/v1alpha/sources`;
}
export function sessionPath(baseUrl, name) {
    return `${baseUrl}/v1alpha/${name}`;
}
export function sessionsListPath(baseUrl) {
    return `${baseUrl}/v1alpha/sessions`;
}
export function sessionsCreatePath(baseUrl) {
    return `${baseUrl}/v1alpha/sessions`;
}
export function sendMessagePath(baseUrl, name) {
    return `${baseUrl}/v1alpha/${name}:sendMessage`;
}
export function approvePlanPath(baseUrl, name) {
    return `${baseUrl}/v1alpha/${name}:approvePlan`;
}
export function activitiesListPath(baseUrl, name) {
    return `${baseUrl}/v1alpha/${name}/activities`;
}
export function activityPath(baseUrl, name) {
    return `${baseUrl}/v1alpha/${name}`;
}
