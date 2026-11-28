import { describe, expect, it } from 'vitest';
import { buildCategoryTree, collectCategoryAndChildIds } from './category-tree';
import { makeCategory } from './test-fixtures';

describe('buildCategoryTree', () => {
  it('groups sub-categories under their parent, sorted by name', () => {
    const categories = [
      makeCategory({ id: 'sport', name: 'Sport' }),
      makeCategory({ id: 'maths', name: 'Maths', parentId: 'cours' }),
      makeCategory({ id: 'cours', name: 'Cours' }),
      makeCategory({ id: 'anglais', name: 'anglais', parentId: 'cours' }),
    ];

    const tree = buildCategoryTree(categories);

    expect(tree.map((node) => node.category.id)).toEqual(['cours', 'sport']);
    expect(tree[0]?.children.map((child) => child.id)).toEqual(['anglais', 'maths']);
    expect(tree[1]?.children).toEqual([]);
  });

  it('excludes deleted categories and sub-categories', () => {
    const categories = [
      makeCategory({ id: 'cours' }),
      makeCategory({ id: 'old', deletedAt: '2026-02-01T00:00:00.000Z' }),
      makeCategory({ id: 'maths', parentId: 'cours', deletedAt: '2026-02-01T00:00:00.000Z' }),
    ];

    const tree = buildCategoryTree(categories);

    expect(tree.map((node) => node.category.id)).toEqual(['cours']);
    expect(tree[0]?.children).toEqual([]);
  });
});

describe('collectCategoryAndChildIds', () => {
  it('returns the category and its active sub-categories only', () => {
    const categories = [
      makeCategory({ id: 'cours' }),
      makeCategory({ id: 'maths', parentId: 'cours' }),
      makeCategory({ id: 'old', parentId: 'cours', deletedAt: '2026-02-01T00:00:00.000Z' }),
      makeCategory({ id: 'sport' }),
    ];

    expect(collectCategoryAndChildIds('cours', categories)).toEqual(['cours', 'maths']);
    expect(collectCategoryAndChildIds('sport', categories)).toEqual(['sport']);
  });
});
