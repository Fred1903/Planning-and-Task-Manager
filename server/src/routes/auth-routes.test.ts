import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { LOGIN_MAX_FAILURES } from '../config/constants';
import { openDatabase } from '../db/database';
import { createAuthService } from '../services/auth-service';

const PASSWORD = 'correct horse battery';

async function setup(password: string | null = PASSWORD) {
  const { app } = createApp({ db: await openDatabase(':memory:'), clientDir: null, password, fetchText: async () => '' });
  const login = (attempt: string, from = '203.0.113.7') =>
    app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.1, ${from}` },
      body: JSON.stringify({ password: attempt }),
    });
  const tokenOf = async (response: Response): Promise<string> => {
    const body: unknown = await response.json();
    return typeof body === 'object' && body !== null && 'token' in body && typeof body.token === 'string' ? body.token : '';
  };
  const pull = (token?: string) =>
    app.request('/api/sync/pull?since=0', token === undefined ? {} : { headers: { authorization: `Bearer ${token}` } });
  return { app, login, tokenOf, pull };
}

describe('login', () => {
  it('protects the API: no token, wrong token or wrong password are refused', async () => {
    const { app, login, pull } = await setup();
    expect((await pull()).status).toBe(401);
    expect((await pull('123.forged')).status).toBe(401);
    expect((await app.request('/api/calendar/status')).status).toBe(401);
    expect((await login('wrong password')).status).toBe(401);
    expect((await app.request('/api/health')).status).toBe(200);
  });

  it('gives a token for the right password, accepted on every API route', async () => {
    const { app, login, tokenOf, pull } = await setup();
    const response = await login(PASSWORD);
    expect(response.status).toBe(200);
    const token = await tokenOf(response);
    expect((await pull(token)).status).toBe(200);
    expect((await app.request('/api/calendar/status', { headers: { authorization: `Bearer ${token}` } })).status).toBe(200);
  });

  it('locks an address out after too many wrong passwords, without blocking others', async () => {
    const { login } = await setup();
    for (let attempt = 0; attempt < LOGIN_MAX_FAILURES; attempt += 1) {
      expect((await login('guess')).status).toBe(401);
    }
    expect((await login(PASSWORD)).status).toBe(429);
    expect((await login(PASSWORD, '198.51.100.4')).status).toBe(200);
  });

  it('stays open when no password is set (server reachable from this machine only)', async () => {
    const { pull } = await setup(null);
    expect((await pull()).status).toBe(200);
  });

  it('sends security headers', async () => {
    const { app } = await setup();
    const response = await app.request('/api/health');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('strict-transport-security')).toContain('max-age');
  });
});

describe('auth tokens', () => {
  it('expire, and are invalidated when the password changes', () => {
    let now = 1_000;
    const auth = createAuthService(PASSWORD, () => now);
    const token = auth.login(PASSWORD) ?? '';
    expect(auth.verify(token)).toBe(true);
    expect(createAuthService('another password').verify(token)).toBe(false);
    now += 400 * 24 * 60 * 60 * 1000;
    expect(auth.verify(token)).toBe(false);
  });
});
