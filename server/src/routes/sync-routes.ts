import { Hono } from 'hono';
import { PULL_PAGE_SIZE } from '../config/constants';
import type { SyncService } from '../services/sync-service';

const BAD_REQUEST = 400;

export function createSyncRoutes(service: SyncService) {
  const routes = new Hono();

  routes.post('/push', async (context) => {
    const body: unknown = await context.req.json().catch(() => null);
    const records = service.parsePushRequest(body);
    if (records === null) {
      return context.json({ error: 'Invalid push request' }, BAD_REQUEST);
    }
    return context.json(await service.push(records));
  });

  routes.get('/pull', async (context) => {
    const since = Number(context.req.query('since') ?? '0');
    if (!Number.isInteger(since) || since < 0) {
      return context.json({ error: 'Invalid cursor' }, BAD_REQUEST);
    }
    return context.json(await service.pull(since, PULL_PAGE_SIZE));
  });

  return routes;
}
