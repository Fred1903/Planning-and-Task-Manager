import { Hono } from 'hono';
import type { AuthService } from '../services/auth-service';
import type { LoginLimiter } from '../services/login-limiter';

const UNAUTHORIZED = 401;
const TOO_MANY_REQUESTS = 429;

/**
 * Behind a host's proxy (e.g. Render), the client address is the last X-Forwarded-For entry:
 * that one is added by the proxy, earlier ones come from the client and can be forged.
 */
function clientAddress(forwardedFor: string | undefined): string {
  return forwardedFor?.split(',').at(-1)?.trim() || 'direct';
}

export function createAuthRoutes(auth: AuthService, limiter: LoginLimiter) {
  const routes = new Hono();

  routes.post('/login', async (context) => {
    const client = clientAddress(context.req.header('x-forwarded-for'));
    if (limiter.isLocked(client)) {
      return context.json({ error: 'Too many attempts' }, TOO_MANY_REQUESTS);
    }
    const body: unknown = await context.req.json().catch(() => null);
    const password = typeof body === 'object' && body !== null && 'password' in body && typeof body.password === 'string' ? body.password : '';
    const token = auth.login(password);
    if (token === null) {
      limiter.recordFailure(client);
      return context.json({ error: 'Wrong password' }, UNAUTHORIZED);
    }
    limiter.reset(client);
    return context.json({ token });
  });

  return routes;
}
