import {
  isClientCollection,
  isNewerVersion,
  isSyncCollection,
  isSyncEnvelope,
  type PullResponse,
  type PushResponse,
  type SyncEnvelope,
} from '@todoapp/shared';
import { MAX_PUSH_RECORDS } from '../config/constants';
import type { RecordRepository } from '../repositories/record-repository';

function parseJson(text: string): unknown {
  return JSON.parse(text);
}

export function createSyncService(repository: RecordRepository) {
  /** Pushes run one after another so each write gets a unique, increasing seq. */
  let pushQueue: Promise<unknown> = Promise.resolve();

  async function storeNewer(envelopes: readonly SyncEnvelope[]): Promise<PushResponse> {
    let seq = await repository.maxSeq();
    let accepted = 0;
    for (const envelope of envelopes) {
      const stored = await repository.find(envelope.collection, envelope.id);
      const storedVersion = stored && { updatedAt: stored.updatedAt, data: parseJson(stored.data) };
      if (isNewerVersion(envelope, storedVersion)) {
        seq += 1;
        accepted += 1;
        await repository.upsert({
          collection: envelope.collection,
          id: envelope.id,
          updatedAt: envelope.updatedAt,
          seq,
          data: JSON.stringify(envelope.data),
        });
      }
    }
    return { accepted };
  }

  return {
    /** Validates a push body: a bounded array of well-formed records of tables devices may write. */
    parsePushRequest(body: unknown): SyncEnvelope[] | null {
      if (typeof body !== 'object' || body === null || !('records' in body) || !Array.isArray(body.records)) {
        return null;
      }
      const list: unknown[] = body.records;
      const isAllowed = (item: unknown): item is SyncEnvelope => isSyncEnvelope(item) && isClientCollection(item.collection);
      return list.length <= MAX_PUSH_RECORDS && list.every(isAllowed) ? list.filter(isAllowed) : null;
    },

    /**
     * Stores each record that is newer than the server's copy (last-write-wins).
     * Also used by the server itself for imported calendar events.
     * Re-pushing the same records is harmless, so a push interrupted midway can simply be retried.
     */
    push(envelopes: readonly SyncEnvelope[]): Promise<PushResponse> {
      const run = pushQueue.then(() => storeNewer(envelopes));
      pushQueue = run.catch(() => undefined);
      return run;
    },

    /** Records written after `since`, oldest first, one page at a time. */
    async pull(since: number, pageSize: number): Promise<PullResponse> {
      const rows = await repository.listSince(since, pageSize + 1);
      const page = rows.slice(0, pageSize);
      const records = page.flatMap((row): SyncEnvelope[] =>
        isSyncCollection(row.collection)
          ? [{ collection: row.collection, id: row.id, updatedAt: row.updatedAt, data: parseJson(row.data) }]
          : [],
      );
      return { records, cursor: page.at(-1)?.seq ?? since, hasMore: rows.length > pageSize };
    },
  };
}

export type SyncService = ReturnType<typeof createSyncService>;
