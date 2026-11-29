import type { CalendarSourceStatus } from '@todoapp/shared';
import { CALENDAR_API_PATH } from '../config/constants';
import { requestServer } from './server-api';
import { syncService } from './sync-service';

export interface CalendarSourceFields {
  name: string;
  color: string;
  /** Only sent when given: the server keeps the current address otherwise. */
  url?: string;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function isSourceStatus(value: unknown): value is CalendarSourceStatus {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.color === 'string' &&
    typeof value.eventCount === 'number' &&
    'lastRefreshAt' in value &&
    'lastError' in value
  );
}

async function call(path: string, init?: RequestInit): Promise<CalendarSourceStatus[]> {
  const response = await requestServer(`${CALENDAR_API_PATH}${path}`, init);
  if (!isObject(response) || !Array.isArray(response.calendars)) throw new Error('Invalid calendar status');
  const calendars: unknown[] = response.calendars;
  return calendars.filter(isSourceStatus);
}

/** Calls the server, then syncs so the imported events show up right away. */
async function change(path: string, method: string, fields?: CalendarSourceFields): Promise<CalendarSourceStatus[]> {
  const calendars = await call(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: fields === undefined ? undefined : JSON.stringify(fields),
  });
  await syncService.syncNow();
  return calendars;
}

/**
 * Connected calendars. Secret addresses are sent to the server, which alone keeps them;
 * the app never stores them. Events then arrive through the normal sync.
 */
export const calendarSourceService = {
  list: (): Promise<CalendarSourceStatus[]> => call('/status'),
  add: (fields: Required<CalendarSourceFields>) => change('/calendars', 'POST', fields),
  update: (id: string, fields: CalendarSourceFields) => change(`/calendars/${encodeURIComponent(id)}`, 'PATCH', fields),
  remove: (id: string) => change(`/calendars/${encodeURIComponent(id)}`, 'DELETE'),
  refresh: () => change('/refresh', 'POST'),
};
