import { describe, expect, it } from 'vitest';
import type { CalendarStatusResponse, PullResponse, SyncEnvelope } from '@todoapp/shared';
import { createApp } from '../app';
import { openDatabase } from '../db/database';
import { createServerSettingRepository } from '../repositories/server-setting-repository';

/** Test-only: reads a response of this very API, whose shape the server code defines. */
async function body<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

const PERSONAL = 'https://calendar.google.com/calendar/ical/me%40gmail.com/private-abc123/basic.ics';
const WORK = 'https://calendar.google.com/calendar/ical/work%40gmail.com/private-def456/basic.ics';
const inDays = (days: number, hour: number) => {
  const date = new Date(Date.now() + days * 86_400_000);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};
const vevent = (uid: string, title: string, days: number) =>
  `BEGIN:VEVENT\nUID:${uid}\nSUMMARY:${title}\nDTSTART:${inDays(days, 9)}\nDTEND:${inDays(days, 10)}\nEND:VEVENT`;
const feed = (...events: string[]) => `BEGIN:VCALENDAR\nVERSION:2.0\n${events.join('\n')}\nEND:VCALENDAR`;
const field = (record: SyncEnvelope, key: string): unknown => Reflect.get(Object(record.data), key);

async function setup() {
  const db = await openDatabase(':memory:');
  const feeds = new Map([
    [PERSONAL, feed(vevent('a', 'Dentiste', 2), vevent('b', 'Réunion', 3))],
    [WORK, feed(vevent('b', 'Réunion', 3), vevent('c', 'Comité', 4))],
  ]);
  const failing = new Set<string>();
  const { app } = createApp({
    db,
    clientDir: null,
    fetchText: async (url) => {
      if (failing.has(url)) throw new Error('fetch failed');
      return feeds.get(url) ?? '';
    },
  });
  const json = (method: string, path: string, data?: unknown) =>
    app.request(`/api/calendar${path}`, { method, headers: { 'content-type': 'application/json' }, body: data === undefined ? undefined : JSON.stringify(data) });
  const add = async (name: string, url: string) => body<CalendarStatusResponse>(await json('POST', '/calendars', { name, color: '#3366cc', url }));
  const pull = async (since: number) => body<PullResponse>(await app.request(`/api/sync/pull?since=${since}`));
  const live = async () => (await pull(0)).records.filter((record) => field(record, 'deletedAt') === null);
  return { app, db, feeds, failing, json, add, pull, live };
}

describe('calendar import', () => {
  it('imports several calendars, one record per calendar, and never exposes the addresses', async () => {
    const { add, live } = await setup();
    await add('Perso', PERSONAL);
    const status = await add('Travail', WORK);
    expect(status.calendars.map((c) => [c.name, c.eventCount, c.lastError])).toEqual([
      ['Perso', 2, null],
      ['Travail', 2, null],
    ]);
    expect(JSON.stringify(status)).not.toContain('private-');
    const events = await live();
    expect(events).toHaveLength(4);
    expect(events.filter((record) => field(record, 'title') === 'Réunion').map((record) => field(record, 'calendarName'))).toEqual(['Perso', 'Travail']);
  });

  it('only sends changes on refresh, and keeps the events of a calendar that fails', async () => {
    const { add, pull, feeds, failing, json } = await setup();
    await add('Perso', PERSONAL);
    await add('Travail', WORK);
    const { cursor } = await pull(0);
    await json('POST', '/refresh');
    expect((await pull(cursor)).records).toEqual([]);

    feeds.set(PERSONAL, feed(vevent('a', 'Dentiste (déplacé)', 2)));
    failing.add(WORK);
    const status = await body<CalendarStatusResponse>(await json('POST', '/refresh'));
    expect(status.calendars.map((c) => [c.name, c.eventCount, c.lastError])).toEqual([
      ['Perso', 1, null],
      ['Travail', 2, 'fetch failed'],
    ]);
    const changes = (await pull(cursor)).records.map((record) => [field(record, 'title'), field(record, 'deletedAt') !== null]);
    expect(changes).toEqual([
      ['Dentiste (déplacé)', false],
      ['Réunion', true],
    ]);
  });

  it('renames and recolors a calendar on its events, and removes them when disconnected', async () => {
    const { add, json, live } = await setup();
    const { calendars } = await add('Perso', PERSONAL);
    const id = calendars[0]?.id ?? '';
    await json('PATCH', `/calendars/${id}`, { name: 'Maison', color: '#aa3355' });
    expect((await live()).map((record) => [field(record, 'calendarName'), field(record, 'color')])).toEqual([
      ['Maison', '#aa3355'],
      ['Maison', '#aa3355'],
    ]);
    const removed = await body<CalendarStatusResponse>(await json('DELETE', `/calendars/${id}`));
    expect(removed.calendars).toEqual([]);
    expect(await live()).toEqual([]);
    expect((await json('DELETE', `/calendars/${id}`)).status).toBe(404);
  });

  it('rejects invalid calendars', async () => {
    const { json } = await setup();
    const post = (data: unknown) => json('POST', '/calendars', data);
    expect((await post({ name: 'A', color: '#123456', url: 'http://example.com/cal.ics' })).status).toBe(400);
    expect((await post({ name: 'A', color: '#123456', url: 'not a url' })).status).toBe(400);
    expect((await post({ name: '', color: '#123456', url: PERSONAL })).status).toBe(400);
    expect((await post({ name: 'A', color: 'blue', url: PERSONAL })).status).toBe(400);
    expect((await post({ name: 'A', color: '#123456' })).status).toBe(400);
  });

  it('migrates the single calendar of earlier versions', async () => {
    const { db, json } = await setup();
    await createServerSettingRepository(db).set('calendarUrl', PERSONAL);
    const status = await body<CalendarStatusResponse>(await json('POST', '/refresh'));
    expect(status.calendars.map((c) => [c.name, c.eventCount])).toEqual([['Google Agenda', 2]]);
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
