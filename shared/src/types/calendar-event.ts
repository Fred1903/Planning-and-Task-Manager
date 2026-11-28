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
