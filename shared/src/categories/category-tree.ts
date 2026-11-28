import type { Category, CategoryNode } from '../types/category';

function byName(a: Category, b: Category): number {
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
}

/** Groups active categories into top-level categories with their sub-categories, sorted by name. */
export function buildCategoryTree(categories: readonly Category[]): CategoryNode[] {
  const active = categories.filter((category) => category.deletedAt === null);

  return active
    .filter((category) => category.parentId === null)
    .sort(byName)
    .map((root) => ({
      category: root,
      children: active.filter((category) => category.parentId === root.id).sort(byName),
    }));
}

/** Returns the id of the category and of all its active sub-categories. */
export function collectCategoryAndChildIds(
  categoryId: string,
  categories: readonly Category[],
): string[] {
  const childIds = categories
    .filter((category) => category.parentId === categoryId && category.deletedAt === null)
    .map((category) => category.id);

  return [categoryId, ...childIds];
}
