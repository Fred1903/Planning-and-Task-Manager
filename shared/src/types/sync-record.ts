/** Fields carried by every record that is synced between devices. Dates are ISO 8601 strings. */
export interface SyncRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
