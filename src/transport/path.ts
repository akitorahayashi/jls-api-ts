/**
 * Resource-name path construction for Jules API endpoints.
 *
 * Resource names are inserted verbatim: `sources/**` slashes remain literal path
 * segments and are never percent-encoded, and custom verbs use a trailing
 * `:verb` suffix. The `/v1alpha` version prefix is appended here.
 */

export function sourcePath(baseUrl: string, name: string): string {
  return `${baseUrl}/v1alpha/${name}`;
}

export function sourcesListPath(baseUrl: string): string {
  return `${baseUrl}/v1alpha/sources`;
}

export function sessionPath(baseUrl: string, name: string): string {
  return `${baseUrl}/v1alpha/${name}`;
}

export function sessionsListPath(baseUrl: string): string {
  return `${baseUrl}/v1alpha/sessions`;
}

export function sessionsCreatePath(baseUrl: string): string {
  return `${baseUrl}/v1alpha/sessions`;
}

export function sendMessagePath(baseUrl: string, name: string): string {
  return `${baseUrl}/v1alpha/${name}:sendMessage`;
}

export function approvePlanPath(baseUrl: string, name: string): string {
  return `${baseUrl}/v1alpha/${name}:approvePlan`;
}

export function activitiesListPath(baseUrl: string, name: string): string {
  return `${baseUrl}/v1alpha/${name}/activities`;
}

export function activityPath(baseUrl: string, name: string): string {
  return `${baseUrl}/v1alpha/${name}`;
}
