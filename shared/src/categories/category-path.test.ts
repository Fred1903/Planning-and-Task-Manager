import { describe, expect, it } from 'vitest';
import { getCategoryPath } from './category-path';
import { makeCategory } from './test-fixtures';

const DELETED = '2026-02-01T00:00:00.000Z';
const cours = makeCategory({ id: 'cours' });
const anglais = makeCategory({ id: 'anglais', parentId: 'cours' });
const categories = [
  cours,
  anglais,
  makeCategory({ id: 'gone', deletedAt: DELETED }),
  makeCategory({ id: 'child-of-gone', parentId: 'gone' }),
];

describe('getCategoryPath', () => {
  it('resolves top-level categories and sub-categories', () => {
    expect(getCategoryPath('cours', categories)).toEqual({ root: cours, sub: null });
    expect(getCategoryPath('anglais', categories)).toEqual({ root: cours, sub: anglais });
  });

  it('returns null for no category, unknown, deleted or orphaned ones', () => {
    for (const id of [null, 'nope', 'gone', 'child-of-gone']) {
      expect(getCategoryPath(id, categories)).toBeNull();
    }
  });
});
