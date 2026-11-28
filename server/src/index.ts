import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { CALENDAR_REFRESH_INTERVAL_MS, DATABASE_FILE_NAME, DEFAULT_DATA_DIR, DEFAULT_HOST, DEFAULT_PORT } from './config/constants';
import { openDatabase } from './db/database';

const port = Number(process.env.PORT ?? DEFAULT_PORT);
const hostname = process.env.HOST ?? DEFAULT_HOST;
const dataDir = resolve(process.env.DATA_DIR ?? DEFAULT_DATA_DIR);
const clientDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'client', 'dist');

mkdirSync(dataDir, { recursive: true });
const db = await openDatabase(pathToFileURL(join(dataDir, DATABASE_FILE_NAME)).href);
const { app, calendar } = createApp({ db, clientDir: existsSync(clientDir) ? clientDir : null });

// Imported calendar: refreshed now and then regularly (failures keep the last imported events).
void calendar.refresh();
setInterval(() => void calendar.refresh(), CALENDAR_REFRESH_INTERVAL_MS);

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`Planning server on http://${info.address}:${info.port} (data: ${dataDir})`);
  if (!existsSync(clientDir)) {
    console.log('Client not built: run "npm run build" to serve the app too.');
  }
});
