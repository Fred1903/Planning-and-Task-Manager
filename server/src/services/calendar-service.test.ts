import { describe, expect, it } from 'vitest';
import type { PullResponse, SyncEnvelope } from '@todoapp/shared';
import { createApp } from '../app';
import { openDatabase } from '../db/database';
import type { CalendarStatus } from './calendar-service';

/** Test-only: reads a response of this very API, whose shape the server code defines. */
async function body<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

const SECRET_URL = 'https://calendar.google.com/calendar/ical/me%40gmail.com/private-abc123/basic.ics';
const inDays = (days: number, hour: number) => {
  const date = new Date(Date.now() + days * 86_400_000);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};
const vevent = (uid: string, title: string, days: number) =>
  `BEGIN:VEVENT\nUID:${uid}\nSUMMARY:${title}\nDTSTART:${inDays(days, 9)}\nDTEND:${inDays(days, 10)}\nEND:VEVENT`;
const feed = (...events: string[]) => `BEGIN:VCALENDAR\nVERSION:2.0\n${events.join('\n')}\nEND:VCALENDAR`;

async function setup() {
  const state = { feed: feed(vevent('a', 'Dentiste', 2), vevent('b', 'Réunion', 3)), fail: false };
  const { app } = createApp({
    db: await openDatabase(':memory:'),
    clientDir: null,
    fetchText: async (url) => {
      if (state.fail) throw new Error('fetch failed');
      expect(url).toBe(SECRET_URL);
      return state.feed;
    },
  });
  const status = async (path: string, init?: RequestInit) => body<CalendarStatus>(await app.request(path, init));
  const put = (url: string | null) =>
    app.request('/api/calendar/source', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url }) });
  const pull = async (since: number) => body<PullResponse>(await app.request(`/api/sync/pull?since=${since}`));
  return { app, state, status, put, pull };
}

describe('calendar import', () => {
  it('imports the feed as calendarEvents records and never exposes the secret address', async () => {
    const { put, pull, status: getStatus } = await setup();
    const response = await put(SECRET_URL.replace('https://', 'webcal://'));
    expect(response.status).toBe(200);
    const status = await body<CalendarStatus>(response);
    expect(status).toMatchObject({ configured: true, lastError: null, eventCount: 2 });
    expect(JSON.stringify(status)).not.toContain('private-abc123');
    const { records } = await pull(0);
    expect(records.map((record: SyncEnvelope) => [record.collection, Reflect.get(Object(record.data), 'title')])).toEqual([
      ['calendarEvents', 'Dentiste'],
      ['calendarEvents', 'Réunion'],
    ]);
    expect((await getStatus('/api/calendar/status')).configured).toBe(true);
  });

  it('only sends changes on refresh: updates, deletions, nothing for unchanged events', async () => {
    const { put, pull, state, app } = await setup();
    await put(SECRET_URL);
    const { cursor } = await pull(0);
    await app.request('/api/calendar/refresh', { method: 'POST' });
    expect((await pull(cursor)).records).toEqual([]);

    state.feed = feed(vevent('a', 'Dentiste (déplacé)', 2));
    await app.request('/api/calendar/refresh', { method: 'POST' });
    const changes = (await pull(cursor)).records.map((record: SyncEnvelope) => [Reflect.get(Object(record.data), 'title'), Reflect.get(Object(record.data), 'deletedAt') !== null]);
    expect(changes).toEqual([
      ['Dentiste (déplacé)', false],
      ['Réunion', true],
    ]);
  });

  it('keeps the last events when the feed cannot be fetched, and reports the error', async () => {
    const { put, state, status: getStatus } = await setup();
    await put(SECRET_URL);
    state.fail = true;
    const status = await getStatus('/api/calendar/refresh', { method: 'POST' });
    expect(status).toMatchObject({ configured: true, lastError: 'fetch failed', eventCount: 2 });
  });

  it('rejects non-https addresses and removes events on disconnect', async () => {
    const { put, pull } = await setup();
    expect((await put('http://example.com/cal.ics')).status).toBe(400);
    expect((await put('not a url')).status).toBe(400);
    await put(SECRET_URL);
    const disconnected = await body<CalendarStatus>(await put(null));
    expect(disconnected).toMatchObject({ configured: false, eventCount: 0 });
    const { records } = await pull(0);
    expect(records.every((record: SyncEnvelope) => Reflect.get(Object(record.data), 'deletedAt') !== null)).toBe(true);
  });

  it('refuses calendar events pushed by devices (read-only)', async () => {
    const { app } = await setup();
    const record = { collection: 'calendarEvents', id: 'x', updatedAt: new Date().toISOString(), data: { id: 'x' } };
    const response = await app.request('/api/sync/push', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ records: [record] }),
    });
    expect(response.status).toBe(400);
  });
});
