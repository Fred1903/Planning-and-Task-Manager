import type { CalendarEvent } from '@todoapp/shared';
import { db } from './database';

/** Read-only: these records are written by the server and arrive through sync. */
export const calendarEventRepository = {
  getAll(): Promise<CalendarEvent[]> {
    return db.calendarEvents.toArray();
  },
};
