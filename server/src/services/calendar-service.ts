import type { SyncEnvelope } from '@todoapp/shared';
import { CALENDAR_WINDOW_DAYS, SERVER_SETTING_KEYS } from '../config/constants';
import type { RecordRepository } from '../repositories/record-repository';
import type { ServerSettingRepository } from '../repositories/server-setting-repository';
import { parseCalendar, type ImportedEvent } from './ical-parser';
import type { SyncService } from './sync-service';

const COLLECTION = 'calendarEvents';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface CalendarStatus {
  configured: boolean;
  lastRefreshAt: string | null;
  lastError: string | null;
  eventCount: number;
}

interface StoredEvent extends ImportedEvent {
  createdAt: string;
  deletedAt: string | null;
}

function readStored(json: string): StoredEvent | null {
  const value: unknown = JSON.parse(json);
  if (typeof value !== 'object' || value === null) return null;
  const field = (key: string): unknown => Reflect.get(value, key);
  const [id, title, allDay, start, end, createdAt, deletedAt] = ['id', 'title', 'allDay', 'start', 'end', 'createdAt', 'deletedAt'].map(field);
  return typeof id === 'string' &&
    typeof title === 'string' &&
    typeof allDay === 'boolean' &&
    typeof start === 'string' &&
    typeof end === 'string' &&
    typeof createdAt === 'string' &&
    (typeof deletedAt === 'string' || deletedAt === null)
    ? { id, title, allDay, start, end, createdAt, deletedAt }
    : null;
}

const sameContent = (a: ImportedEvent, b: ImportedEvent) =>
  a.title === b.title && a.allDay === b.allDay && a.start === b.start && a.end === b.end;

/** Google iCal addresses start with https:// (webcal:// is the same feed). */
export function normalizeCalendarUrl(url: string): string | null {
  const trimmed = url.trim().replace(/^webcal:\/\//i, 'https://');
  try {
    return new URL(trimmed).protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

/**
 * Imports the user's calendar (secret iCal address, stored on the server only) as read-only
 * records that devices receive through the normal sync. Changed events are updated,
 * events gone from the feed are soft-deleted, unchanged ones are left alone.
 */
export function createCalendarService(
  settings: ServerSettingRepository,
  records: RecordRepository,
  sync: SyncService,
  fetchText: (url: string) => Promise<string>,
) {
  async function storedEvents(): Promise<StoredEvent[]> {
    return (await records.listByCollection(COLLECTION)).flatMap((row) => readStored(row.data) ?? []);
  }

  async function replaceEvents(imported: readonly ImportedEvent[]): Promise<void> {
    const now = new Date().toISOString();
    const existing = new Map((await storedEvents()).map((event) => [event.id, event]));
    const importedIds = new Set(imported.map((event) => event.id));
    const envelope = (data: StoredEvent): SyncEnvelope => ({ collection: COLLECTION, id: data.id, updatedAt: now, data: { ...data, updatedAt: now } });

    const changes = [
      ...imported.flatMap((event) => {
        const previous = existing.get(event.id);
        if (previous && previous.deletedAt === null && sameContent(previous, event)) return [];
        return [envelope({ ...event, createdAt: previous?.createdAt ?? now, deletedAt: null })];
      }),
      ...[...existing.values()]
        .filter((event) => event.deletedAt === null && !importedIds.has(event.id))
        .map((event) => envelope({ ...event, deletedAt: now })),
    ];
    if (changes.length > 0) await sync.push(changes);
  }

  let running: Promise<void> | null = null;

  async function refresh(): Promise<void> {
    const url = await settings.get(SERVER_SETTING_KEYS.calendarUrl);
    if (url === undefined) return;
    try {
      const now = Date.now();
      const windowDays = CALENDAR_WINDOW_DAYS * MS_PER_DAY;
      await replaceEvents(parseCalendar(await fetchText(url), new Date(now - windowDays), new Date(now + windowDays)));
      await settings.set(SERVER_SETTING_KEYS.calendarLastRefreshAt, new Date().toISOString());
      await settings.remove(SERVER_SETTING_KEYS.calendarLastError);
    } catch (error) {
      await settings.set(SERVER_SETTING_KEYS.calendarLastError, error instanceof Error ? error.message : String(error));
    }
  }

  return {
    /** Fetches the feed now; concurrent calls share the same run. A failure keeps the last imported events. */
    refresh(): Promise<void> {
      running ??= refresh().finally(() => {
        running = null;
      });
      return running;
    },

    /** Connects a calendar (then imports it), or disconnects it (null) and removes its events. */
    async setSource(url: string | null): Promise<boolean> {
      if (url === null) {
        await settings.remove(SERVER_SETTING_KEYS.calendarUrl);
        await settings.remove(SERVER_SETTING_KEYS.calendarLastRefreshAt);
        await settings.remove(SERVER_SETTING_KEYS.calendarLastError);
        await replaceEvents([]);
        return true;
      }
      const normalized = normalizeCalendarUrl(url);
      if (normalized === null) return false;
      await settings.set(SERVER_SETTING_KEYS.calendarUrl, normalized);
      await this.refresh();
      return true;
    },

    /** Never returns the address itself: it is a secret. */
    async status(): Promise<CalendarStatus> {
      return {
        configured: (await settings.get(SERVER_SETTING_KEYS.calendarUrl)) !== undefined,
        lastRefreshAt: (await settings.get(SERVER_SETTING_KEYS.calendarLastRefreshAt)) ?? null,
        lastError: (await settings.get(SERVER_SETTING_KEYS.calendarLastError)) ?? null,
        eventCount: (await storedEvents()).filter((event) => event.deletedAt === null).length,
      };
    },
  };
}

export type CalendarService = ReturnType<typeof createCalendarService>;
