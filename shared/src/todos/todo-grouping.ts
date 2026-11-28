import { buildCategoryTree } from '../categories/category-tree';
import { getCategoryPath } from '../categories/category-path';
import {
  CATEGORY_FILTER_ALL,
  CATEGORY_FILTER_NONE,
  DUE_BUCKETS,
  TODO_PRIORITIES,
} from '../config/constants';
import type { Category } from '../types/category';
import type { Todo, TodoFilter, TodoGroup, TodoGroupBy, TodoGroupLabel } from '../types/todo';
import { compareTodos, getDueBucket } from './todo-status';

export function filterTodos(
  todos: readonly Todo[],
  filter: TodoFilter,
  categories: readonly Category[],
): Todo[] {
  return todos.filter((todo) => {
    if (todo.deletedAt !== null || (!filter.showCompleted && todo.completedAt !== null)) {
      return false;
    }
    if (filter.category === CATEGORY_FILTER_ALL) {
      return true;
    }
    const path = getCategoryPath(todo.categoryId, categories);
    if (filter.category === CATEGORY_FILTER_NONE) {
      return path === null;
    }
    return path?.root.id === filter.category || path?.sub?.id === filter.category;
  });
}

function categoryLabels(categories: readonly Category[]): TodoGroupLabel[] {
  const ids = buildCategoryTree(categories).flatMap(({ category, children }) => [
    category.id,
    ...children.map((child) => child.id),
  ]);
  return [...ids, null].map((categoryId) => ({ type: 'category', categoryId }));
}

function labelOf(todo: Todo, groupBy: TodoGroupBy, categories: readonly Category[], today: string): TodoGroupLabel {
  switch (groupBy) {
    case 'category': {
      const hasActiveCategory = getCategoryPath(todo.categoryId, categories) !== null;
      return { type: 'category', categoryId: hasActiveCategory ? todo.categoryId : null };
    }
    case 'dueDate':
      return { type: 'dueDate', bucket: getDueBucket(todo, today) };
    case 'priority':
      return { type: 'priority', priority: todo.priority };
  }
}

function keyOf(label: TodoGroupLabel): string {
  switch (label.type) {
    case 'category':
      return `category:${label.categoryId ?? 'none'}`;
    case 'dueDate':
      return `dueDate:${label.bucket}`;
    case 'priority':
      return `priority:${label.priority}`;
  }
}

function orderedLabels(groupBy: TodoGroupBy, categories: readonly Category[]): TodoGroupLabel[] {
  switch (groupBy) {
    case 'category':
      return categoryLabels(categories);
    case 'dueDate':
      return DUE_BUCKETS.map((bucket) => ({ type: 'dueDate', bucket }));
    case 'priority':
      return TODO_PRIORITIES.map((priority) => ({ type: 'priority', priority }));
  }
}

/** Groups to-dos in a stable order, omitting empty groups. To-dos are sorted inside each group. */
export function groupTodos(
  todos: readonly Todo[],
  groupBy: TodoGroupBy,
  categories: readonly Category[],
  today: string,
): TodoGroup[] {
  const byKey = new Map<string, Todo[]>();
  for (const todo of todos) {
    const key = keyOf(labelOf(todo, groupBy, categories, today));
    byKey.set(key, [...(byKey.get(key) ?? []), todo]);
  }

  return orderedLabels(groupBy, categories).flatMap((label) => {
    const key = keyOf(label);
    const groupMembers = byKey.get(key);
    return groupMembers === undefined
      ? []
      : [{ key, label, todos: [...groupMembers].sort(compareTodos) }];
  });
}
