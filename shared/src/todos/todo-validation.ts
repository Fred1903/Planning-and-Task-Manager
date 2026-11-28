import { getCategoryPath } from '../categories/category-path';
import {
  DEFAULT_SLOT_MINUTES,
  MINUTES_PER_DAY,
  TODO_ESTIMATE_MAX_MINUTES,
  TODO_TITLE_MAX_LENGTH,
} from '../config/constants';
import { isValidLocalDate } from '../dates/local-date';
import { isValidTime, timeToMinutes } from '../dates/time-of-day';
import { isValidRecurrenceRule } from '../recurrence/recurrence-rule';
import type { Category } from '../types/category';
import type { TodoInput, TodoValidationError } from '../types/todo';

function isValidEstimate(estimate: number | null): boolean {
  return (
    estimate === null ||
    (Number.isInteger(estimate) && estimate > 0 && estimate <= TODO_ESTIMATE_MAX_MINUTES)
  );
}

function validateSchedule(input: TodoInput): TodoValidationError[] {
  const errors: TodoValidationError[] = [];
  if (input.scheduledDate !== null && !isValidLocalDate(input.scheduledDate)) {
    errors.push('invalidScheduledDate');
  }
  if (input.scheduledStart === null) {
    return errors;
  }
  if (!isValidTime(input.scheduledStart)) {
    errors.push('invalidStartTime');
  } else if (
    isValidEstimate(input.estimatedMinutes) &&
    timeToMinutes(input.scheduledStart) + (input.estimatedMinutes ?? DEFAULT_SLOT_MINUTES) >
      MINUTES_PER_DAY
  ) {
    errors.push('endsAfterMidnight');
  }
  if (input.scheduledDate === null) {
    errors.push('startTimeWithoutDate');
  }
  return errors;
}

function validateRecurrence(input: TodoInput): TodoValidationError[] {
  if (input.recurrence === null) {
    return [];
  }
  if (input.scheduledDate === null) {
    return ['recurrenceWithoutDate'];
  }
  return isValidRecurrenceRule(input.recurrence, input.scheduledDate) ? [] : ['invalidRecurrence'];
}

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

  errors.push(...validateSchedule(input), ...validateRecurrence(input));

  if (!isValidEstimate(input.estimatedMinutes)) {
    errors.push('invalidEstimate');
  }

  if (input.categoryId !== null && getCategoryPath(input.categoryId, categories) === null) {
    errors.push('categoryNotFound');
  }

  return errors;
}
