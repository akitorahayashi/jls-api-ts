/**
 * Resource-name path construction for Jules API endpoints.
 *
 * Resource names are inserted verbatim: `sources/**` slashes remain literal path
 * segments and are never percent-encoded, and custom verbs use a trailing
 * `:verb` suffix. The `/v1alpha` version prefix is appended here.
 */
export declare function sourcePath(baseUrl: string, name: string): string;
export declare function sourcesListPath(baseUrl: string): string;
export declare function sessionPath(baseUrl: string, name: string): string;
export declare function sessionsListPath(baseUrl: string): string;
export declare function sessionsCreatePath(baseUrl: string): string;
export declare function sendMessagePath(baseUrl: string, name: string): string;
export declare function approvePlanPath(baseUrl: string, name: string): string;
export declare function activitiesListPath(baseUrl: string, name: string): string;
export declare function activityPath(baseUrl: string, name: string): string;
