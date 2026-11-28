import { getCategoryPath } from '../categories/category-path';
import { buildCategoryTree } from '../categories/category-tree';
import type { DateRange } from '../calendar/calendar-range';
import { computeGoalProgress } from '../goals/goal-progress';
import { belongsToCategory, dayOf, plannedMinutesOf, realizedMinutesOf } from '../goals/time-accounting';
import type { Category } from '../types/category';
import type { Goal } from '../types/goal';
import type { ReviewCategoryLabel, ReviewGoal, ReviewRow, WeekReviewData } from '../types/review';
import type { Todo } from '../types/todo';
import { buildReviewInsights } from './review-insights';

type RowLabel = ReviewCategoryLabel & { depth: 0 | 1 };

function summarize(todos: readonly Todo[]) {
  return {
    plannedMinutes: todos.reduce((sum, todo) => sum + plannedMinutesOf(todo), 0),
    realizedMinutes: todos.reduce((sum, todo) => sum + realizedMinutesOf(todo), 0),
    plannedCount: todos.length,
    doneCount: todos.filter((todo) => todo.completedAt !== null).length,
  };
}

function labelsInTreeOrder(categories: readonly Category[]): RowLabel[] {
  return buildCategoryTree(categories).flatMap(({ category, children }) => [
    { categoryId: category.id, rootName: category.name, subName: null, color: category.color, depth: 0 as const },
    ...children.map((child) => ({
      categoryId: child.id,
      rootName: category.name,
      subName: child.name,
      color: child.color,
      depth: 1 as const,
    })),
  ]);
}

/**
 * Review of a week: per category planned vs realized time and to-dos, weekly goals,
 * totals and insights. Only to-dos checked by the user count as realized.
 */
export function buildWeekReview(
  instances: readonly Todo[],
  goals: readonly Goal[],
  categories: readonly Category[],
  week: DateRange,
): WeekReviewData {
  const weekTodos = instances.filter((todo) => {
    const day = dayOf(todo);
    return todo.deletedAt === null && day !== null && day >= week.start && day <= week.end;
  });
  const weeklyGoals = goals.filter((goal) => goal.deletedAt === null && goal.period === 'week');

  const goalOf = (categoryId: string): ReviewGoal | null => {
    const goal = weeklyGoals.find((candidate) => candidate.categoryId === categoryId);
    if (goal === undefined) return null;
    const progress = computeGoalProgress(goal, weekTodos, week, categories);
    return { unit: goal.unit, target: goal.target, realized: progress.realized, percent: progress.percent };
  };

  const categorizedRows: ReviewRow[] = labelsInTreeOrder(categories).flatMap((label) => {
    const categoryId = label.categoryId ?? '';
    const todos = weekTodos.filter((todo) =>
      label.depth === 0 ? belongsToCategory(todo, categoryId, categories) : todo.categoryId === categoryId,
    );
    const goal = goalOf(categoryId);
    return todos.length > 0 || goal !== null ? [{ ...label, ...summarize(todos), goal }] : [];
  });

  const uncategorized = weekTodos.filter((todo) => getCategoryPath(todo.categoryId, categories) === null);
  const rows =
    uncategorized.length > 0
      ? [...categorizedRows, { categoryId: null, rootName: null, subName: null, color: null, depth: 0 as const, ...summarize(uncategorized), goal: null }]
      : categorizedRows;

  const all = summarize(weekTodos);
  const totals = {
    plannedMinutes: all.plannedMinutes,
    realizedMinutes: all.realizedMinutes,
    totalCount: all.plannedCount,
    doneCount: all.doneCount,
  };
  return { weekStart: week.start, weekEnd: week.end, rows, totals, insights: buildReviewInsights(rows, totals) };
}
