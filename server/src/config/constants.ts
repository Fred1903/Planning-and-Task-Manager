export const DEFAULT_PORT = 8787;

/** Only reachable from this machine; Tailscale (`tailscale serve`) forwards the tailnet to it. */
export const DEFAULT_HOST = '127.0.0.1';

/** Relative to the server's working directory. */
export const DEFAULT_DATA_DIR = 'data';
export const DATABASE_FILE_NAME = 'planning.sqlite';

/** Records returned per pull; the client pulls again while `hasMore` is true. */
export const PULL_PAGE_SIZE = 500;

/** Upper bound of records accepted in one push. */
export const MAX_PUSH_RECORDS = 5000;

export const API_PREFIX = '/api';
