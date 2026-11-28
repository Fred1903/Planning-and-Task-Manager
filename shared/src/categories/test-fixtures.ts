import type { Category } from '../types/category';

const FIXTURE_DATE = '2026-01-01T00:00:00.000Z';

export function makeCategory(overrides: Partial<Category> & Pick<Category, 'id'>): Category {
  return {
    name: overrides.id,
    color: '#123456',
    icon: null,
    parentId: null,
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
    deletedAt: null,
    ...overrides,
  };
}
