import { describe, expect, it } from 'vitest';
import type { SyncEnvelope } from '@todoapp/shared';
import { openDatabase } from '../db/database';
import { createRecordRepository } from '../repositories/record-repository';
import { createSyncService } from './sync-service';

const T1 = '2026-03-10T10:00:00.000Z';
const T2 = '2026-03-10T11:00:00.000Z';

async function newService() {
  return createSyncService(createRecordRepository(await openDatabase(':memory:')));
}

const todo = (id: string, updatedAt: string, title: string): SyncEnvelope => ({
  collection: 'todos',
  id,
  updatedAt,
  data: { id, title, updatedAt },
});

describe('sync service', () => {
  it('stores pushed records and returns them on pull with a cursor', async () => {
    const service = await newService();
    expect(await service.push([todo('a', T1, 'A'), todo('b', T1, 'B')])).toEqual({ accepted: 2 });
    const first = await service.pull(0, 10);
    expect(first.records.map((record) => record.id)).toEqual(['a', 'b']);
    expect(first.hasMore).toBe(false);
    expect((await service.pull(first.cursor, 10)).records).toEqual([]);
  });

  it('keeps the latest version (last-write-wins) and only re-sends changed records', async () => {
    const service = await newService();
    await service.push([todo('a', T2, 'Newer')]);
    const { cursor } = await service.pull(0, 10);
    expect(await service.push([todo('a', T1, 'Older')])).toEqual({ accepted: 0 });
    expect((await service.pull(cursor, 10)).records).toEqual([]);
    expect(await service.push([todo('a', '2026-03-10T12:00:00.000Z', 'Latest')])).toEqual({ accepted: 1 });
    expect((await service.pull(cursor, 10)).records[0]?.data).toMatchObject({ title: 'Latest' });
  });

  it('gives concurrent pushes distinct sequence numbers', async () => {
    const service = await newService();
    await Promise.all([service.push([todo('a', T1, 'A')]), service.push([todo('b', T1, 'B')])]);
    const { records, cursor } = await service.pull(0, 10);
    expect(records).toHaveLength(2);
    expect(cursor).toBe(2);
  });

  it('pages through large pulls', async () => {
    const service = await newService();
    await service.push(['a', 'b', 'c'].map((id) => todo(id, T1, id)));
    const page1 = await service.pull(0, 2);
    expect(page1.records).toHaveLength(2);
    expect(page1.hasMore).toBe(true);
    const page2 = await service.pull(page1.cursor, 2);
    expect(page2.records.map((record) => record.id)).toEqual(['c']);
    expect(page2.hasMore).toBe(false);
  });

  it('keeps the same id in different collections apart', async () => {
    const service = await newService();
    await service.push([todo('x', T1, 'todo'), { collection: 'goals', id: 'x', updatedAt: T1, data: { id: 'x' } }]);
    expect((await service.pull(0, 10)).records.map((record) => record.collection)).toEqual(['todos', 'goals']);
  });

  it('rejects malformed push requests', async () => {
    const service = await newService();
    expect(service.parsePushRequest({ records: [todo('a', T1, 'A')] })).toHaveLength(1);
    for (const invalid of [null, {}, { records: 'x' }, { records: [{ collection: 'meta', id: 'a', updatedAt: T1, data: {} }] }]) {
      expect(service.parsePushRequest(invalid)).toBeNull();
    }
  });
});
