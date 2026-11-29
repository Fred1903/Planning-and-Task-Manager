/**
 * Fills the running sync server with demo data, or removes it:
 *   npm run demo           (add / refresh, relative to today)
 *   npm run demo:remove    (soft-delete everything the demo added)
 * Devices get the changes at their next sync. Uses PORT from the environment (default 8787).
 */
import { isSyncEnvelope, type Category, type SyncEnvelope } from '@todoapp/shared';
import { DEFAULT_PORT } from '../src/config/constants';
import { DEMO_CATEGORIES } from './demo/demo-content';
import { buildDemoRecords, demoId, pastReviewIds } from './demo/demo-records';

const SERVER = `http://localhost:${process.env.PORT ?? DEFAULT_PORT}/api/sync`;
const PUSH_BATCH = 500;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function isCategory(value: unknown): value is Category {
  return isObject(value) && typeof value.id === 'string' && typeof value.name === 'string' && 'parentId' in value && 'deletedAt' in value;
}

async function pullAll(): Promise<SyncEnvelope[]> {
  const records: SyncEnvelope[] = [];
  let since = 0;
  for (;;) {
    const response = await fetch(`${SERVER}/pull?since=${since}`);
    if (!response.ok) throw new Error(`Pull failed: HTTP ${response.status}`);
    const page: unknown = await response.json();
    if (!isObject(page) || !Array.isArray(page.records) || typeof page.cursor !== 'number') {
      throw new Error('Unexpected pull response');
    }
    const list: unknown[] = page.records;
    records.push(...list.filter(isSyncEnvelope));
    since = page.cursor;
    if (page.hasMore !== true) return records;
  }
}

async function push(records: readonly SyncEnvelope[]): Promise<void> {
  for (let index = 0; index < records.length; index += PUSH_BATCH) {
    const response = await fetch(`${SERVER}/push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records: records.slice(index, index + PUSH_BATCH) }),
    });
    if (!response.ok) throw new Error(`Push failed: HTTP ${response.status}`);
  }
}

async function main() {
  const now = new Date();
  const existing = await pullAll();
  const categories = existing.flatMap((record) => (record.collection === 'categories' && isCategory(record.data) ? [record.data] : []));
  const demo = buildDemoRecords(categories, now);

  if (!process.argv.includes('--remove')) {
    await push(demo);
    console.log(`Demo data added: ${demo.length} records. Open the app (or wait for the next sync) to see them.`);
    return;
  }

  const stamp = now.toISOString();
  const demoIds = new Set([
    ...demo.map((record) => record.id),
    ...DEMO_CATEGORIES.map((spec) => demoId(`category:${spec.key}`)),
    ...pastReviewIds(now.toISOString().slice(0, 10)),
  ]);
  const deletions = existing.flatMap((record): SyncEnvelope[] =>
    demoIds.has(record.id) && isObject(record.data) && record.data.deletedAt === null
      ? [{ ...record, updatedAt: stamp, data: { ...record.data, updatedAt: stamp, deletedAt: stamp } }]
      : [],
  );
  await push(deletions);
  console.log(`Demo data removed: ${deletions.length} records.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  console.error(`Is the server running? (npm start, expected at ${SERVER})`);
  process.exitCode = 1;
});
