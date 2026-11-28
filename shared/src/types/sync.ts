/** Tables devices write and push. Device-local state (e.g. sync cursor, seed flags) is never synced. */
export const CLIENT_COLLECTIONS = ['categories', 'todos', 'occurrences', 'goals', 'reviews', 'settings', 'prayers'] as const;

/** Every synced table: devices also pull what only the server writes (imported calendar events). */
export const SYNC_COLLECTIONS = [...CLIENT_COLLECTIONS, 'calendarEvents'] as const;

export type SyncCollection = (typeof SYNC_COLLECTIONS)[number];
export type ClientCollection = (typeof CLIENT_COLLECTIONS)[number];

/** A record as exchanged with the server. `data` is the full record; `id` is its key. */
export interface SyncEnvelope {
  collection: SyncCollection;
  id: string;
  updatedAt: string;
  data: unknown;
}

export interface PushRequest {
  records: SyncEnvelope[];
}

export interface PushResponse {
  /** Records stored because they were newer than the server's copy. */
  accepted: number;
}

export interface PullResponse {
  records: SyncEnvelope[];
  /** Pass it as `since` on the next pull. */
  cursor: number;
  /** True when more records are waiting: pull again right away. */
  hasMore: boolean;
}
