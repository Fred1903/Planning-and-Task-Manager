import { CLIENT_COLLECTIONS, isNewerVersion, SYNC_COLLECTIONS, type SyncCollection, type SyncEnvelope } from '@todoapp/shared';
import { db } from './database';

/** Settings are keyed by `key`; every other synced table by `id`. */
const keyOf = (collection: SyncCollection) => (collection === 'settings' ? 'key' : 'id');

const tableOf = (collection: SyncCollection) => db.table<unknown, string>(collection);

function readVersion(record: unknown, collection: SyncCollection): { id: string; updatedAt: string } | null {
  if (typeof record !== 'object' || record === null) return null;
  const key = keyOf(collection);
  const id: unknown = key in record ? Reflect.get(record, key) : undefined;
  const updatedAt: unknown = 'updatedAt' in record ? record.updatedAt : undefined;
  return typeof id === 'string' && typeof updatedAt === 'string' ? { id, updatedAt } : null;
}

export const syncRepository = {
  /** Local records of the tables devices write, updated after `since` (ISO date, '' = all). */
  async changedSince(since: string): Promise<SyncEnvelope[]> {
    const perCollection = await Promise.all(
      CLIENT_COLLECTIONS.map(async (collection) => {
        const records = await tableOf(collection).where('updatedAt').above(since).toArray();
        return records.flatMap((data): SyncEnvelope[] => {
          const version = readVersion(data, collection);
          return version === null ? [] : [{ collection, id: version.id, updatedAt: version.updatedAt, data }];
        });
      }),
    );
    return perCollection.flat();
  },

  /** Applies records from the server when they are newer than the local copy. Returns how many changed. */
  applyIncoming(envelopes: readonly SyncEnvelope[]): Promise<number> {
    const tables = SYNC_COLLECTIONS.map(tableOf);
    return db.transaction('rw', tables, async () => {
      let applied = 0;
      for (const envelope of envelopes) {
        const incoming = readVersion(envelope.data, envelope.collection);
        if (incoming === null || incoming.id !== envelope.id) continue;
        const table = tableOf(envelope.collection);
        const local = await table.get(envelope.id);
        const localVersion = readVersion(local, envelope.collection);
        if (isNewerVersion(envelope, localVersion === null ? undefined : { updatedAt: localVersion.updatedAt, data: local })) {
          await table.put(envelope.data);
          applied += 1;
        }
      }
      return applied;
    });
  },
};
