import { randomUUID } from 'node:crypto';
import type { CalendarStatusResponse } from '@todoapp/shared';
import { CALENDAR_WINDOW_DAYS } from '../config/constants';
import type { RecordRepository } from '../repositories/record-repository';
import type { ServerSettingRepository } from '../repositories/server-setting-repository';
import { createCalendarEventStore, type SourcedEvent } from './calendar-events';
import { createCalendarSourceStore, type CalendarSource, type CalendarSourceInput } from './calendar-sources';
import { parseCalendar } from './ical-parser';
import type { SyncService } from './sync-service';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Imports the user's calendars (secret iCal addresses, stored on the server only) as read-only
 * records that devices receive through the normal sync. Each calendar is fetched on its own:
 * one failing keeps its last events and does not affect the others.
 */
export function createCalendarService(
  settings: ServerSettingRepository,
  records: RecordRepository,
  sync: SyncService,
  fetchText: (url: string) => Promise<string>,
) {
  const sources = createCalendarSourceStore(settings);
  const events = createCalendarEventStore(records, sync);

  // Changes to the list and refreshes run one at a time.
  let queue: Promise<unknown> = Promise.resolve();
  function serial<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(task);
    queue = run.catch(() => undefined);
    return run;
  }

  async function importSource(source: CalendarSource): Promise<CalendarSource> {
    try {
      const now = Date.now();
      const window = CALENDAR_WINDOW_DAYS * MS_PER_DAY;
      const imported = parseCalendar(await fetchText(source.url), new Date(now - window), new Date(now + window));
      const sourced: SourcedEvent[] = imported.map((event) => ({
        ...event,
        // Same event in two calendars (an invitation): one record per calendar.
        id: event.id.replace(/^gcal:/, `gcal:${source.id}:`),
        calendarId: source.id,
        calendarName: source.name,
        color: source.color,
      }));
      await events.replace((event) => event.calendarId === source.id, sourced);
      return { ...source, lastRefreshAt: new Date().toISOString(), lastError: null };
    } catch (error) {
      return { ...source, lastError: error instanceof Error ? error.message : String(error) };
    }
  }

  async function refreshAll(): Promise<void> {
    const list = await Promise.all((await sources.list()).map(importSource));
    await sources.save(list);
    // Events of removed calendars, or imported before calendars had ids, are removed.
    const ids = new Set(list.map((source) => source.id));
    await events.replace((event) => event.calendarId === undefined || !ids.has(event.calendarId), []);
  }

  async function status(): Promise<CalendarStatusResponse> {
    const active = await events.activeCalendarIds();
    return {
      calendars: (await sources.list()).map(({ url: _secret, ...source }) => ({
        ...source,
        eventCount: active.filter((id) => id === source.id).length,
      })),
    };
  }

  return {
    /** Never returns the addresses: they are secrets. */
    status,

    /** Fetches every calendar now. A failure keeps that calendar's last imported events. */
    refresh(): Promise<CalendarStatusResponse> {
      return serial(async () => {
        await refreshAll();
        return status();
      });
    },

    /** Adds a calendar and imports it. Name, color and address are required. */
    add(input: CalendarSourceInput): Promise<CalendarStatusResponse | null> {
      const { name, color, url } = input;
      if (name === undefined || color === undefined || url === undefined) return Promise.resolve(null);
      return serial(async () => {
        const source = await importSource({ id: randomUUID(), name, color, url, lastRefreshAt: null, lastError: null });
        await sources.save([...(await sources.list()), source]);
        return status();
      });
    },

    /** Renames, recolors or changes the address of a calendar, then re-imports it. null if unknown. */
    update(id: string, input: CalendarSourceInput): Promise<CalendarStatusResponse | null> {
      return serial(async () => {
        const list = await sources.list();
        const current = list.find((source) => source.id === id);
        if (!current) return null;
        const updated = await importSource({ ...current, ...input });
        await sources.save(list.map((source) => (source.id === id ? updated : source)));
        return status();
      });
    },

    /** Disconnects a calendar and removes its events from every device. null if unknown. */
    remove(id: string): Promise<CalendarStatusResponse | null> {
      return serial(async () => {
        const list = await sources.list();
        if (!list.some((source) => source.id === id)) return null;
        await sources.save(list.filter((source) => source.id !== id));
        await events.replace((event) => event.calendarId === id, []);
        return status();
      });
    },
  };
}

export type CalendarService = ReturnType<typeof createCalendarService>;
