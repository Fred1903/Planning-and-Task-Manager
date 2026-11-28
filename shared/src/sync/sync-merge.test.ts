import { describe, expect, it } from 'vitest';
import { isNewerVersion, isSyncEnvelope } from './sync-merge';

const T1 = '2026-03-10T10:00:00.000Z';
const T2 = '2026-03-10T11:00:00.000Z';

describe('isNewerVersion', () => {
  it('accepts anything when nothing is stored', () => {
    expect(isNewerVersion({ updatedAt: T1, data: {} }, undefined)).toBe(true);
  });

  it('keeps the most recently updated version', () => {
    expect(isNewerVersion({ updatedAt: T2, data: { a: 1 } }, { updatedAt: T1, data: { a: 2 } })).toBe(true);
    expect(isNewerVersion({ updatedAt: T1, data: { a: 1 } }, { updatedAt: T2, data: { a: 2 } })).toBe(false);
  });

  it('breaks ties the same way whatever the order, and ignores identical copies', () => {
    const a = { updatedAt: T1, data: { title: 'A' } };
    const b = { updatedAt: T1, data: { title: 'B' } };
    expect(isNewerVersion(b, a)).toBe(true);
    expect(isNewerVersion(a, b)).toBe(false);
    expect(isNewerVersion(a, { ...a })).toBe(false);
  });
});

describe('isSyncEnvelope', () => {
  it('accepts valid records and rejects malformed ones', () => {
    expect(isSyncEnvelope({ collection: 'todos', id: 'x', updatedAt: T1, data: { id: 'x' } })).toBe(true);
    for (const invalid of [
      null,
      'text',
      { collection: 'meta', id: 'x', updatedAt: T1, data: {} },
      { collection: 'todos', id: '', updatedAt: T1, data: {} },
      { collection: 'todos', id: 'x', updatedAt: 'yesterday', data: {} },
      { collection: 'todos', id: 'x', updatedAt: T1, data: null },
    ]) {
      expect(isSyncEnvelope(invalid)).toBe(false);
    }
  });
});
