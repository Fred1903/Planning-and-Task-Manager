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

/** Imported calendar: refreshed at startup and then at this interval. */
export const CALENDAR_REFRESH_INTERVAL_MS = 15 * 60 * 1000;
export const CALENDAR_FETCH_TIMEOUT_MS = 20_000;
/** Events kept from this many days in the past to this many days ahead. */
export const CALENDAR_WINDOW_DAYS = 366;
/** Safety cap when expanding a recurring event without an end. */
export const CALENDAR_MAX_OCCURRENCES_PER_EVENT = 1000;

export const SERVER_SETTING_KEYS = {
  /** Connected calendars (JSON list, with their secret addresses). */
  calendars: 'calendars',
  /** Single calendar of earlier versions, migrated into the list. */
  legacyCalendarUrl: 'calendarUrl',
  legacyCalendarLastRefreshAt: 'calendarLastRefreshAt',
  legacyCalendarLastError: 'calendarLastError',
} as const;

export const CALENDAR_NAME_MAX_LENGTH = 40;
/** Name and color given to the calendar migrated from the single-calendar version. */
export const LEGACY_CALENDAR_NAME = 'Google Agenda';
export const DEFAULT_CALENDAR_COLOR = '#4a7fc1';

/** How long a device stays signed in after entering the password. */
export const AUTH_TOKEN_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000;
/** Shortest password accepted in APP_PASSWORD. */
export const MIN_PASSWORD_LENGTH = 10;
/** Wrong passwords allowed per client address within LOGIN_LOCK_MS before logins are refused. */
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_LOCK_MS = 15 * 60 * 1000;
/** Largest request body accepted by the API. */
export const MAX_BODY_BYTES = 10 * 1024 * 1024;
/** Hosts that only this machine can reach: the server may run without a password there. */
export const LOOPBACK_HOSTS: readonly string[] = ['127.0.0.1', 'localhost', '::1'];
