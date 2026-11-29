import { Hono } from 'hono';
import { parseSourceInput } from '../services/calendar-sources';
import type { CalendarService } from '../services/calendar-service';

const BAD_REQUEST = 400;
const NOT_FOUND = 404;

export function createCalendarRoutes(service: CalendarService) {
  const routes = new Hono();
  const readInput = async (request: Request) => parseSourceInput(await request.json().catch(() => null));

  routes.get('/status', async (context) => context.json(await service.status()));

  routes.post('/refresh', async (context) => context.json(await service.refresh()));

  routes.post('/calendars', async (context) => {
    const input = await readInput(context.req.raw);
    const status = input === null ? null : await service.add(input);
    return status === null ? context.json({ error: 'Invalid calendar' }, BAD_REQUEST) : context.json(status);
  });

  routes.patch('/calendars/:id', async (context) => {
    const input = await readInput(context.req.raw);
    if (input === null) return context.json({ error: 'Invalid calendar' }, BAD_REQUEST);
    const status = await service.update(context.req.param('id'), input);
    return status === null ? context.json({ error: 'Unknown calendar' }, NOT_FOUND) : context.json(status);
  });

  routes.delete('/calendars/:id', async (context) => {
    const status = await service.remove(context.req.param('id'));
    return status === null ? context.json({ error: 'Unknown calendar' }, NOT_FOUND) : context.json(status);
  });

  return routes;
}
