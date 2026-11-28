import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { openDatabase } from './db/database';

const T1 = '2026-03-10T10:00:00.000Z';

const { app } = createApp({ db: await openDatabase(':memory:'), clientDir: null });

describe('HTTP API', () => {

  it('answers health checks', async () => {
    const response = await app.request('/api/health');
    expect(await response.json()).toEqual({ ok: true });
  });

  it('pushes and pulls records', async () => {
    const record = { collection: 'todos', id: 'a', updatedAt: T1, data: { id: 'a' } };
    const push = await app.request('/api/sync/push', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ records: [record] }),
    });
    expect(await push.json()).toEqual({ accepted: 1 });
    const pull = await app.request('/api/sync/pull?since=0');
    expect(await pull.json()).toEqual({ records: [record], cursor: 1, hasMore: false });
  });

  it('rejects invalid input with 400', async () => {
    expect((await app.request('/api/sync/push', { method: 'POST', body: 'not json' })).status).toBe(400);
    expect((await app.request('/api/sync/pull?since=-1')).status).toBe(400);
  });

  it('serves the built client, with index.html for app routes', async () => {
    const clientDir = mkdtempSync(join(tmpdir(), 'planning-client-'));
    writeFileSync(join(clientDir, 'index.html'), '<!doctype html><title>Planning</title>');
    writeFileSync(join(clientDir, 'app.js'), 'console.log(1)');
    const { app: withClient } = createApp({ db: await openDatabase(':memory:'), clientDir });
    expect(await (await withClient.request('/app.js')).text()).toBe('console.log(1)');
    expect(await (await withClient.request('/semaine')).text()).toContain('<title>Planning</title>');
    expect((await withClient.request('/api/health')).status).toBe(200);
  });
});
