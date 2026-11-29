import type { SyncRecord } from './sync-record';

/**
 * An event imported from the user's external calendar (Google), read-only in the app.
 * Written by the server only; one record per occurrence of recurring events.
 */
export interface CalendarEvent extends SyncRecord {
  title: string;
  allDay: boolean;
  /** Timed events: ISO instants. All-day events: local dates (YYYY-MM-DD), `end` exclusive. */
  start: string;
  end: string;
  /** Calendar it comes from (several Google calendars can be connected). Absent in events imported before that. */
  calendarId?: string;
  calendarName?: string;
  /** Display color chosen for its calendar (#rrggbb). */
  color?: string;
}

/** The part of an event that falls on one local day, in the device's time zone. */
export interface CalendarEventSlot {
  event: CalendarEvent;
  day: string;
  /** "HH:mm", null for all-day events. */
  startTime: string | null;
  /** "HH:mm" (may be "24:00"), null for all-day events. */
  endTime: string | null;
}

/** A connected calendar as the server reports it: never its secret address. */
export interface CalendarSourceStatus {
  id: string;
  name: string;
  color: string;
  lastRefreshAt: string | null;
  lastError: string | null;
  eventCount: number;
}

export interface CalendarStatusResponse {
  calendars: CalendarSourceStatus[];
}
