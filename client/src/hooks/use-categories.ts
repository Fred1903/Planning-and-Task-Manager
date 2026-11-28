import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { buildCategoryTree, type Category, type CategoryNode } from '@todoapp/shared';
import { categoryService } from '../services/category-service';

export function useCategories(): Category[] | undefined {
  return useLiveQuery(() => categoryService.listAll(), []);
}

export function useCategoryTree(): CategoryNode[] | undefined {
  const categories = useCategories();
  return useMemo(
    () => (categories === undefined ? undefined : buildCategoryTree(categories)),
    [categories],
  );
}

export function useAttachedTodoCount(categoryId: string): number {
  return useLiveQuery(() => categoryService.countAttachedTodos(categoryId), [categoryId]) ?? 0;
}

export function useCategoryActions() {
  return {
    createCategory: categoryService.create,
    updateCategory: categoryService.update,
    removeCategory: categoryService.remove,
  };
}
