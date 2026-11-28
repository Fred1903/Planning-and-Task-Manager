import { getCategoryPath, type Category, type Goal, type GoalUnit, type ReviewCategoryLabel } from '@todoapp/shared';
import { fr } from './fr';
import { formatDuration, weekdayName } from './format';

/** "Cours → Anglais", "Sport", or "Sans catégorie". */
export function formatCategoryNames(rootName: string | null, subName: string | null): string {
  if (rootName === null) return fr.categories.none;
  return subName === null ? rootName : `${rootName}${fr.categories.pathSeparator}${subName}`;
}

export function categoryLabel(categoryId: string | null, categories: readonly Category[]): string {
  const path = getCategoryPath(categoryId, categories);
  return formatCategoryNames(path?.root.name ?? null, path?.sub?.name ?? null);
}

export function reviewLabel(label: ReviewCategoryLabel): string {
  return formatCategoryNames(label.rootName, label.subName);
}

/** Time goals in minutes ("2 h 30"), session goals as a count ("3 séances"). */
export function formatGoalAmount(unit: GoalUnit, value: number): string {
  if (unit === 'time') return formatDuration(value);
  return `${value} séance${value > 1 ? 's' : ''}`;
}

/** "3 h par semaine · avant jeudi" */
export function describeGoal(goal: Goal): string {
  const before = goal.beforeWeekday === null ? null : weekdayName(goal.beforeWeekday, 'long');
  return fr.goals.describe(formatGoalAmount(goal.unit, goal.target), goal.period, before);
}
