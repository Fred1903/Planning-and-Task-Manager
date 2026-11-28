import type { Category } from '../types/category';

export interface CategoryPath {
  root: Category;
  sub: Category | null;
}

/** Resolves an active category id to its top-level category and optional sub-category. */
export function getCategoryPath(
  categoryId: string | null,
  categories: readonly Category[],
): CategoryPath | null {
  const findActive = (id: string) =>
    categories.find((category) => category.id === id && category.deletedAt === null);

  const category = categoryId === null ? undefined : findActive(categoryId);
  if (category === undefined) {
    return null;
  }
  if (category.parentId === null) {
    return { root: category, sub: null };
  }
  const root = findActive(category.parentId);
  return root === undefined ? null : { root, sub: category };
}

/** Color of the to-do's category: its sub-category's color, else its category's. */
export function getCategoryColor(categoryId: string | null, categories: readonly Category[]): string | undefined {
  const path = getCategoryPath(categoryId, categories);
  return path === null ? undefined : (path.sub ?? path.root).color;
}
