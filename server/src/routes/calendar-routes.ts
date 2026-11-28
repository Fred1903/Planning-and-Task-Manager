import { Hono } from 'hono';
import type { CalendarService } from '../services/calendar-service';

const BAD_REQUEST = 400;

export function createCalendarRoutes(service: CalendarService) {
  const routes = new Hono();

  routes.get('/status', async (context) => context.json(await service.status()));

  routes.put('/source', async (context) => {
    const body: unknown = await context.req.json().catch(() => null);
    const url = typeof body === 'object' && body !== null && 'url' in body ? body.url : undefined;
    if (url !== null && typeof url !== 'string') {
      return context.json({ error: 'Invalid calendar address' }, BAD_REQUEST);
    }
    if (!(await service.setSource(url))) {
      return context.json({ error: 'Invalid calendar address' }, BAD_REQUEST);
    }
    return context.json(await service.status());
  });

  routes.post('/refresh', async (context) => {
    await service.refresh();
    return context.json(await service.status());
  });

  return routes;
}
