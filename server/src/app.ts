import { relative } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { API_PREFIX, CALENDAR_FETCH_TIMEOUT_MS } from './config/constants';
import type { AppDatabase } from './db/database';
import { createRecordRepository } from './repositories/record-repository';
import { createServerSettingRepository } from './repositories/server-setting-repository';
import { createCalendarRoutes } from './routes/calendar-routes';
import { createSyncRoutes } from './routes/sync-routes';
import { createCalendarService } from './services/calendar-service';
import { createSyncService } from './services/sync-service';

interface AppOptions {
  db: AppDatabase;
  /** Built client (client/dist) to serve, so the app and its API share one address. */
  clientDir: string | null;
  /** Downloads the calendar feed; replaced in tests. */
  fetchText?: (url: string) => Promise<string>;
}

async function fetchTextOverHttp(url: string): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(CALENDAR_FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

export function createApp({ db, clientDir, fetchText = fetchTextOverHttp }: AppOptions) {
  const records = createRecordRepository(db);
  const sync = createSyncService(records);
  const calendar = createCalendarService(createServerSettingRepository(db), records, sync, fetchText);

  const app = new Hono();
  app.get(`${API_PREFIX}/health`, (context) => context.json({ ok: true }));
  app.route(`${API_PREFIX}/sync`, createSyncRoutes(sync));
  app.route(`${API_PREFIX}/calendar`, createCalendarRoutes(calendar));

  if (clientDir !== null) {
    // serveStatic resolves `root` from the working directory.
    const root = relative(process.cwd(), clientDir);
    app.use('/*', serveStatic({ root }));
    // Single-page app: unknown paths get the app, which handles navigation itself.
    app.get('*', serveStatic({ root, path: 'index.html' }));
  }
  return { app, calendar };
}
