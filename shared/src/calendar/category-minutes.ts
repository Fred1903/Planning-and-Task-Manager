import { getCategoryPath } from '../categories/category-path';
import { plannedMinutesOf } from '../goals/time-accounting';
import type { Category } from '../types/category';
import type { Todo } from '../types/todo';

export interface CategoryMinutes {
  /** Top-level category id, null for uncategorized to-dos. */
  rootCategoryId: string | null;
  minutes: number;
}

/** Planned time per top-level category, largest first. Untimed to-dos without estimate count 0. */
export function plannedMinutesByRootCategory(
  instances: readonly Todo[],
  categories: readonly Category[],
): CategoryMinutes[] {
  const totals = new Map<string | null, number>();
  for (const instance of instances) {
    const minutes = plannedMinutesOf(instance);
    if (minutes === 0) continue;
    const rootId = getCategoryPath(instance.categoryId, categories)?.root.id ?? null;
    totals.set(rootId, (totals.get(rootId) ?? 0) + minutes);
  }
  return [...totals]
    .map(([rootCategoryId, minutes]) => ({ rootCategoryId, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}
