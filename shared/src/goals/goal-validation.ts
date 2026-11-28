import { getCategoryPath } from '../categories/category-path';
import { DAYS_PER_WEEK, GOAL_MAX_SESSIONS, GOAL_MAX_TIME_MINUTES } from '../config/constants';
import type { Category } from '../types/category';
import type { GoalInput, GoalValidationError } from '../types/goal';

export function validateGoalInput(input: GoalInput, categories: readonly Category[]): GoalValidationError[] {
  const errors: GoalValidationError[] = [];
  if (getCategoryPath(input.categoryId, categories) === null) {
    errors.push('categoryNotFound');
  }
  const max = input.unit === 'time' ? GOAL_MAX_TIME_MINUTES : GOAL_MAX_SESSIONS;
  if (!Number.isInteger(input.target) || input.target <= 0 || input.target > max) {
    errors.push('invalidTarget');
  }
  // "Before Monday" would leave no day to count: only Tuesday to Sunday make sense.
  const before = input.beforeWeekday;
  if (before !== null && (input.period !== 'week' || before < 2 || before > DAYS_PER_WEEK)) {
    errors.push('invalidBeforeWeekday');
  }
  return errors;
}
