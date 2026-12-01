import { isSyncEnvelope, type PullResponse, type SyncEnvelope } from '@todoapp/shared';
import { META_KEYS, SYNC_API_PATH, SYNC_PUSH_BATCH_SIZE } from '../config/constants';
import { metaRepository } from '../db/meta-repository';
import { syncRepository } from '../db/sync-repository';
import { nowIso } from './record-factory';
import { AuthRequiredError, requestServer } from './server-api';

export type SyncOutcome = { ok: true } | { ok: false; error: 'offline' | 'unreachable' | 'auth' };

function isPullResponse(value: unknown): value is PullResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'records' in value &&
    Array.isArray(value.records) &&
    value.records.every(isSyncEnvelope) &&
    'cursor' in value &&
    typeof value.cursor === 'number' &&
    'hasMore' in value &&
    typeof value.hasMore === 'boolean'
  );
}

/** Sends local changes not pushed yet, in batches, then remembers how far it got. */
async function push(): Promise<void> {
  const changes = await syncRepository.changedSince((await metaRepository.get(META_KEYS.syncLastPushedAt)) ?? '');
  for (let start = 0; start < changes.length; start += SYNC_PUSH_BATCH_SIZE) {
    const records: SyncEnvelope[] = changes.slice(start, start + SYNC_PUSH_BATCH_SIZE);
    await requestServer(`${SYNC_API_PATH}/push`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ records }),
    });
  }
  const latest = changes.reduce((max, change) => (change.updatedAt > max ? change.updatedAt : max), '');
  if (latest !== '') await metaRepository.set(META_KEYS.syncLastPushedAt, latest);
}

/** Fetches what other devices changed since the last pull and applies it locally. */
async function pull(): Promise<void> {
  let cursor = Number((await metaRepository.get(META_KEYS.syncCursor)) ?? '0');
  for (let hasMore = true; hasMore; ) {
    const page = await requestServer(`${SYNC_API_PATH}/pull?since=${cursor}`);
    if (!isPullResponse(page)) throw new Error('Invalid pull response');
    await syncRepository.applyIncoming(page.records);
    cursor = page.cursor;
    hasMore = page.hasMore;
    await metaRepository.set(META_KEYS.syncCursor, String(cursor));
  }
}

let running: Promise<SyncOutcome> | null = null;

async function run(): Promise<SyncOutcome> {
  if (!navigator.onLine) {
    await metaRepository.set(META_KEYS.syncLastError, 'offline');
    return { ok: false, error: 'offline' };
  }
  try {
    await push();
    await pull();
    await metaRepository.set(META_KEYS.syncLastSuccessAt, nowIso());
    await metaRepository.remove([META_KEYS.syncLastError]);
    return { ok: true };
  } catch (error) {
    const reason = error instanceof AuthRequiredError ? 'auth' : 'unreachable';
    await metaRepository.set(META_KEYS.syncLastError, reason);
    return { ok: false, error: reason };
  }
}

export const syncService = {
  /** Push then pull. Never throws: failures are recorded and retried on the next sync. */
  syncNow(): Promise<SyncOutcome> {
    running ??= run().finally(() => {
      running = null;
    });
    return running;
  },

  /** Changing server starts over: everything local is pushed and everything remote pulled. */
  async setServerUrl(url: string): Promise<void> {
    await metaRepository.set(META_KEYS.syncServerUrl, url.trim().replace(/\/+$/, ''));
    await metaRepository.remove([META_KEYS.syncCursor, META_KEYS.syncLastPushedAt, META_KEYS.syncLastSuccessAt, META_KEYS.syncLastError]);
  },
};
