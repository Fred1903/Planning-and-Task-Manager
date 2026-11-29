import type { SyncEnvelope } from '@todoapp/shared';
import type { RecordRepository } from '../repositories/record-repository';
import type { ImportedEvent } from './ical-parser';
import type { SyncService } from './sync-service';

const COLLECTION = 'calendarEvents';

/** An imported event with the calendar it comes from. */
export interface SourcedEvent extends ImportedEvent {
  calendarId?: string;
  calendarName?: string;
  color?: string;
}

interface StoredEvent extends SourcedEvent {
  createdAt: string;
  deletedAt: string | null;
}

function readStored(json: string): StoredEvent | null {
  const value: unknown = JSON.parse(json);
  if (typeof value !== 'object' || value === null) return null;
  const field = (key: string): unknown => Reflect.get(value, key);
  const [id, title, allDay, start, end, createdAt, deletedAt] = ['id', 'title', 'allDay', 'start', 'end', 'createdAt', 'deletedAt'].map(field);
  const optional = (key: string) => {
    const text = field(key);
    return typeof text === 'string' ? text : undefined;
  };
  return typeof id === 'string' &&
    typeof title === 'string' &&
    typeof allDay === 'boolean' &&
    typeof start === 'string' &&
    typeof end === 'string' &&
    typeof createdAt === 'string' &&
    (typeof deletedAt === 'string' || deletedAt === null)
    ? { id, title, allDay, start, end, createdAt, deletedAt, calendarId: optional('calendarId'), calendarName: optional('calendarName'), color: optional('color') }
    : null;
}

const sameContent = (a: SourcedEvent, b: SourcedEvent) =>
  a.title === b.title &&
  a.allDay === b.allDay &&
  a.start === b.start &&
  a.end === b.end &&
  a.calendarName === b.calendarName &&
  a.color === b.color;

/** Imported events as read-only sync records: only changes are written, so devices pull little. */
export function createCalendarEventStore(records: RecordRepository, sync: SyncService) {
  async function list(): Promise<StoredEvent[]> {
    return (await records.listByCollection(COLLECTION)).flatMap((row) => readStored(row.data) ?? []);
  }

  return {
    async activeCalendarIds(): Promise<(string | undefined)[]> {
      return (await list()).filter((event) => event.deletedAt === null).map((event) => event.calendarId);
    },

    /**
     * Makes the stored events selected by `belongs` match `imported`: new and changed events
     * are written, missing ones soft-deleted, unchanged ones left alone.
     */
    async replace(belongs: (event: SourcedEvent) => boolean, imported: readonly SourcedEvent[]): Promise<void> {
      const now = new Date().toISOString();
      const existing = new Map((await list()).map((event) => [event.id, event]));
      const importedIds = new Set(imported.map((event) => event.id));
      const envelope = (data: StoredEvent): SyncEnvelope => ({ collection: COLLECTION, id: data.id, updatedAt: now, data: { ...data, updatedAt: now } });

      const changes = [
        ...imported.flatMap((event) => {
          const previous = existing.get(event.id);
          if (previous && previous.deletedAt === null && sameContent(previous, event)) return [];
          return [envelope({ ...event, createdAt: previous?.createdAt ?? now, deletedAt: null })];
        }),
        ...[...existing.values()]
          .filter((event) => event.deletedAt === null && belongs(event) && !importedIds.has(event.id))
          .map((event) => envelope({ ...event, deletedAt: now })),
      ];
      if (changes.length > 0) await sync.push(changes);
    },
  };
}
