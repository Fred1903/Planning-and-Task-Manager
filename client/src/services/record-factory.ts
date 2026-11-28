import type { SyncRecord } from '@todoapp/shared';

export function nowIso(): string {
  return new Date().toISOString();
}

export function newSyncFields(id: string = crypto.randomUUID()): SyncRecord {
  const now = nowIso();
  return { id, createdAt: now, updatedAt: now, deletedAt: null };
}
