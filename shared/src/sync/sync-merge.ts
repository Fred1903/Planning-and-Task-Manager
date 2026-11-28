import { CLIENT_COLLECTIONS, SYNC_COLLECTIONS, type ClientCollection, type SyncCollection, type SyncEnvelope } from '../types/sync';

interface Versioned {
  updatedAt: string;
  data: unknown;
}

/**
 * Last-write-wins: the incoming version replaces the stored one when it was updated later.
 * On equal timestamps the larger serialized content wins, so every device and the server
 * pick the same version whatever the order in which they receive them.
 */
export function isNewerVersion(incoming: Versioned, stored: Versioned | undefined): boolean {
  if (stored === undefined) return true;
  if (incoming.updatedAt !== stored.updatedAt) return incoming.updatedAt > stored.updatedAt;
  return JSON.stringify(incoming.data) > JSON.stringify(stored.data);
}

export function isSyncCollection(value: unknown): value is SyncCollection {
  return SYNC_COLLECTIONS.some((collection) => collection === value);
}

export function isClientCollection(value: unknown): value is ClientCollection {
  return CLIENT_COLLECTIONS.some((collection) => collection === value);
}

/** Checks the shape of a record received over the network. */
export function isSyncEnvelope(value: unknown): value is SyncEnvelope {
  if (typeof value !== 'object' || value === null) return false;
  if (!('collection' in value && 'id' in value && 'updatedAt' in value && 'data' in value)) return false;
  const { collection, id, updatedAt, data } = value;
  return (
    isSyncCollection(collection) &&
    typeof id === 'string' &&
    id.length > 0 &&
    typeof updatedAt === 'string' &&
    !Number.isNaN(Date.parse(updatedAt)) &&
    typeof data === 'object' &&
    data !== null
  );
}
