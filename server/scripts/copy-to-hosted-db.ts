/**
 * Copies the local database (server/data/planning.sqlite) to the hosted one, once, before deploying:
 *   DATABASE_URL=libsql://… DATABASE_AUTH_TOKEN=… npm run copy-to-hosted-db -w server
 * Refuses to run if the hosted database already holds data, so nothing is ever overwritten.
 */
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient, type InValue } from '@libsql/client';
import { DATABASE_FILE_NAME, DEFAULT_DATA_DIR } from '../src/config/constants';
import { openDatabase } from '../src/db/database';

const BATCH_SIZE = 200;
const TABLES = ['records', 'server_settings'] as const;

const targetUrl = process.env.DATABASE_URL?.trim();
const targetToken = process.env.DATABASE_AUTH_TOKEN?.trim();
if (!targetUrl) {
  console.error('Set DATABASE_URL (and DATABASE_AUTH_TOKEN) to the hosted database first.');
  process.exit(1);
}

const sourceFile = join(resolve(process.env.DATA_DIR ?? DEFAULT_DATA_DIR), DATABASE_FILE_NAME);
const source = createClient({ url: pathToFileURL(sourceFile).href });
await openDatabase(targetUrl, targetToken); // creates the tables
const target = createClient({ url: targetUrl, authToken: targetToken });

const existing = await target.execute('SELECT COUNT(*) AS count FROM records');
if (Number(existing.rows[0]?.count ?? 0) > 0) {
  console.error('The hosted database already contains data: nothing copied.');
  process.exit(1);
}

for (const table of TABLES) {
  const { rows, columns } = await source.execute(`SELECT * FROM ${table}`);
  const insert = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    const batch = rows.slice(start, start + BATCH_SIZE).map((row) => ({
      sql: insert,
      args: columns.map((column): InValue => row[column] ?? null),
    }));
    await target.batch(batch, 'write');
  }
  console.log(`${table}: ${rows.length} rows copied`);
}
console.log('Done. The local database is left untouched.');
