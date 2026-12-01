import { relative } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { API_PREFIX, CALENDAR_FETCH_TIMEOUT_MS, LOGIN_LOCK_MS, LOGIN_MAX_FAILURES, MAX_BODY_BYTES } from './config/constants';
import type { AppDatabase } from './db/database';
import { createRecordRepository } from './repositories/record-repository';
import { createServerSettingRepository } from './repositories/server-setting-repository';
import { createAuthRoutes } from './routes/auth-routes';
import { createCalendarRoutes } from './routes/calendar-routes';
import { createSyncRoutes } from './routes/sync-routes';
import { createAuthService } from './services/auth-service';
import { createCalendarService } from './services/calendar-service';
import { createLoginLimiter } from './services/login-limiter';
import { createSyncService } from './services/sync-service';

const UNAUTHORIZED = 401;
const PAYLOAD_TOO_LARGE = 413;
/** Reachable without signing in: the health check (for the host) and the login itself. */
const PUBLIC_API_PATHS: readonly string[] = [`${API_PREFIX}/health`, `${API_PREFIX}/auth/login`];

interface AppOptions {
  db: AppDatabase;
  /** Built client (client/dist) to serve, so the app and its API share one address. */
  clientDir: string | null;
  /** APP_PASSWORD. null: no login (only when the server is reachable from this machine alone). */
  password?: string | null;
  /** Downloads the calendar feed; replaced in tests. */
  fetchText?: (url: string) => Promise<string>;
}

async function fetchTextOverHttp(url: string): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(CALENDAR_FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

export function createApp({ db, clientDir, password = null, fetchText = fetchTextOverHttp }: AppOptions) {
  const records = createRecordRepository(db);
  const sync = createSyncService(records);
  const calendar = createCalendarService(createServerSettingRepository(db), records, sync, fetchText);
  const auth = createAuthService(password);

  const app = new Hono();
  app.use('*', secureHeaders());
  app.use(`${API_PREFIX}/*`, bodyLimit({ maxSize: MAX_BODY_BYTES, onError: (context) => context.json({ error: 'Too large' }, PAYLOAD_TOO_LARGE) }));
  app.use(`${API_PREFIX}/*`, async (context, next) => {
    if (!auth.enabled || PUBLIC_API_PATHS.includes(context.req.path)) return next();
    const header = context.req.header('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : '';
    if (!auth.verify(token)) return context.json({ error: 'Authentication required' }, UNAUTHORIZED);
    return next();
  });

  app.get(`${API_PREFIX}/health`, (context) => context.json({ ok: true }));
  app.route(`${API_PREFIX}/auth`, createAuthRoutes(auth, createLoginLimiter(LOGIN_MAX_FAILURES, LOGIN_LOCK_MS)));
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
