import { addDaysToLocalDate } from '../dates/local-date';
import type { DateRange } from '../calendar/calendar-range';
import type { Category } from '../types/category';
import type { Goal, GoalProgress } from '../types/goal';
import type { Todo } from '../types/todo';
import { belongsToCategory, dayOf, plannedMinutesOf, realizedMinutesOf } from './time-accounting';

const PERCENT = 100;

export function toPercent(realized: number, target: number): number {
  return target <= 0 ? 0 : Math.min(PERCENT, Math.round((realized / target) * PERCENT));
}

/** Last day counted for a goal: the day before `beforeWeekday` for weekly goals, else the period end. */
function countedUntil(goal: Goal, period: DateRange): string {
  if (goal.period !== 'week' || goal.beforeWeekday === null) {
    return period.end;
  }
  return addDaysToLocalDate(period.start, goal.beforeWeekday - 2);
}

/**
 * Progress of a goal over a period (the week or month containing the instances).
 * Only to-dos the user checked count as realized; planned ones only add to `planned`.
 */
export function computeGoalProgress(
  goal: Goal,
  instances: readonly Todo[],
  period: DateRange,
  categories: readonly Category[],
): GoalProgress {
  const until = countedUntil(goal, period);
  const counted = instances.filter((todo) => {
    const day = dayOf(todo);
    return (
      todo.deletedAt === null &&
      day !== null &&
      day >= period.start &&
      day <= until &&
      belongsToCategory(todo, goal.categoryId, categories)
    );
  });
  const done = counted.filter((todo) => todo.completedAt !== null);
  const isTime = goal.unit === 'time';
  const planned = isTime ? counted.reduce((sum, todo) => sum + plannedMinutesOf(todo), 0) : counted.length;
  const realized = isTime ? done.reduce((sum, todo) => sum + realizedMinutesOf(todo), 0) : done.length;

  return { goal, planned, realized, percent: toPercent(realized, goal.target), countedUntil: until };
}
