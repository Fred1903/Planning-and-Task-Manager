import { getCategoryPath } from '../categories/category-path';
import { TODO_ESTIMATE_MAX_MINUTES, TODO_TITLE_MAX_LENGTH } from '../config/constants';
import { isValidLocalDate } from '../dates/local-date';
import type { Category } from '../types/category';
import type { TodoInput, TodoValidationError } from '../types/todo';

export function validateTodoInput(
  input: TodoInput,
  categories: readonly Category[],
): TodoValidationError[] {
  const errors: TodoValidationError[] = [];
  const title = input.title.trim();

  if (title.length === 0) {
    errors.push('titleRequired');
  } else if (title.length > TODO_TITLE_MAX_LENGTH) {
    errors.push('titleTooLong');
  }

  if (input.dueDate !== null && !isValidLocalDate(input.dueDate)) {
    errors.push('invalidDueDate');
  }

  if (input.scheduledDate !== null && !isValidLocalDate(input.scheduledDate)) {
    errors.push('invalidScheduledDate');
  }

  const estimate = input.estimatedMinutes;
  if (
    estimate !== null &&
    (!Number.isInteger(estimate) || estimate <= 0 || estimate > TODO_ESTIMATE_MAX_MINUTES)
  ) {
    errors.push('invalidEstimate');
  }

  if (input.categoryId !== null && getCategoryPath(input.categoryId, categories) === null) {
    errors.push('categoryNotFound');
  }

  return errors;
}
