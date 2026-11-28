import { CALENDAR_API_PATH } from '../config/constants';
import { requestServer } from './server-api';
import { syncService } from './sync-service';

export interface CalendarSourceStatus {
  configured: boolean;
  lastRefreshAt: string | null;
  lastError: string | null;
  eventCount: number;
}

function isStatus(value: unknown): value is CalendarSourceStatus {
  return (
    typeof value === 'object' &&
    value !== null &&
    'configured' in value &&
    typeof value.configured === 'boolean' &&
    'eventCount' in value &&
    typeof value.eventCount === 'number' &&
    'lastRefreshAt' in value &&
    'lastError' in value
  );
}

async function call(path: string, init?: RequestInit): Promise<CalendarSourceStatus> {
  const status = await requestServer(`${CALENDAR_API_PATH}${path}`, init);
  if (!isStatus(status)) throw new Error('Invalid calendar status');
  return status;
}

/**
 * Connection to the user's calendar. The secret address is sent to the server, which keeps it;
 * the app never stores it. Events then arrive through the normal sync.
 */
export const calendarSourceService = {
  getStatus(): Promise<CalendarSourceStatus> {
    return call('/status');
  },

  async connect(url: string | null): Promise<CalendarSourceStatus> {
    const status = await call('/source', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    await syncService.syncNow();
    return status;
  },

  async refresh(): Promise<CalendarSourceStatus> {
    const status = await call('/refresh', { method: 'POST' });
    await syncService.syncNow();
    return status;
  },
};
