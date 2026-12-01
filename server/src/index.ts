import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import {
  CALENDAR_REFRESH_INTERVAL_MS,
  DATABASE_FILE_NAME,
  DEFAULT_DATA_DIR,
  DEFAULT_HOST,
  DEFAULT_PORT,
  LOOPBACK_HOSTS,
  MIN_PASSWORD_LENGTH,
} from './config/constants';
import { openDatabase } from './db/database';

const port = Number(process.env.PORT ?? DEFAULT_PORT);
const hostname = process.env.HOST ?? DEFAULT_HOST;
const dataDir = resolve(process.env.DATA_DIR ?? DEFAULT_DATA_DIR);
const clientDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'client', 'dist');
const password = process.env.APP_PASSWORD?.trim() || null;
const databaseUrl = process.env.DATABASE_URL?.trim() || null;

// Reachable from the network without a password would expose all the data: refuse to start.
if (password === null && !LOOPBACK_HOSTS.includes(hostname)) {
  console.error(`APP_PASSWORD is required when the server listens on ${hostname}. See .env.example.`);
  process.exit(1);
}
if (password !== null && password.length < MIN_PASSWORD_LENGTH) {
  console.error(`APP_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
  process.exit(1);
}

async function openConfiguredDatabase() {
  if (databaseUrl !== null) return openDatabase(databaseUrl, process.env.DATABASE_AUTH_TOKEN?.trim() || undefined);
  mkdirSync(dataDir, { recursive: true });
  return openDatabase(pathToFileURL(join(dataDir, DATABASE_FILE_NAME)).href);
}

const db = await openConfiguredDatabase();
const { app, calendar } = createApp({ db, clientDir: existsSync(clientDir) ? clientDir : null, password });

// Imported calendar: refreshed now and then regularly (failures keep the last imported events).
void calendar.refresh();
setInterval(() => void calendar.refresh(), CALENDAR_REFRESH_INTERVAL_MS);

serve({ fetch: app.fetch, port, hostname }, (info) => {
  const storage = databaseUrl !== null ? 'hosted database' : dataDir;
  console.log(`Planning server on http://${info.address}:${info.port} (data: ${storage}, login: ${password !== null ? 'on' : 'off'})`);
  if (!existsSync(clientDir)) {
    console.log('Client not built: run "npm run build" to serve the app too.');
  }
});
