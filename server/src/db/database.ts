import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { records, serverSettings } from './schema';

/** Same structure as schema.ts, created on startup: a single table needs no migration tool. */
const CREATE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS records (
    collection TEXT NOT NULL,
    id TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    seq INTEGER NOT NULL,
    data TEXT NOT NULL,
    PRIMARY KEY (collection, id)
  );
  CREATE INDEX IF NOT EXISTS records_seq_idx ON records (seq);
  CREATE TABLE IF NOT EXISTS server_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

/**
 * Opens (or creates) the database: a file: URL (local), a libsql:// URL with its token
 * (hosted database, e.g. Turso), or ':memory:' in tests.
 */
export async function openDatabase(url: string, authToken?: string) {
  const client = createClient({ url, authToken });
  await client.executeMultiple(CREATE_SCHEMA);
  return drizzle(client, { schema: { records, serverSettings } });
}

export type AppDatabase = Awaited<ReturnType<typeof openDatabase>>;
