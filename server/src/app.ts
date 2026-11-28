import { relative } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { API_PREFIX } from './config/constants';
import type { AppDatabase } from './db/database';
import { createRecordRepository } from './repositories/record-repository';
import { createSyncRoutes } from './routes/sync-routes';
import { createSyncService } from './services/sync-service';

interface AppOptions {
  db: AppDatabase;
  /** Built client (client/dist) to serve, so the app and its API share one address. */
  clientDir: string | null;
}

export function createApp({ db, clientDir }: AppOptions) {
  const app = new Hono();
  app.get(`${API_PREFIX}/health`, (context) => context.json({ ok: true }));
  app.route(`${API_PREFIX}/sync`, createSyncRoutes(createSyncService(createRecordRepository(db))));

  if (clientDir !== null) {
    // serveStatic resolves `root` from the working directory.
    const root = relative(process.cwd(), clientDir);
    app.use('/*', serveStatic({ root }));
    // Single-page app: unknown paths get the app, which handles navigation itself.
    app.get('*', serveStatic({ root, path: 'index.html' }));
  }
  return app;
}
