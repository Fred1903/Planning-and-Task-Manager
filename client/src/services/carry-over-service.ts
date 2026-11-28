import type { TodoInstance, TodoResult } from '@todoapp/shared';
import { inDataTransaction } from '../db/database';
import { instanceService } from './instance-service';
import { reviewService } from './review-service';
import { todoService } from './todo-service';

async function recordIfDone(instance: TodoInstance, result: TodoResult): Promise<TodoResult> {
  if (result.ok && instance.scheduledDate !== null) {
    await reviewService.recordPostponed(instance.scheduledDate);
  }
  return result;
}

/**
 * What to do with an unfinished to-do, always on the user's request: postpone it to a date
 * or put it back in the unplanned list. Each postponement is counted in its week's review.
 */
export const carryOverService = {
  postponeTo(instance: TodoInstance, day: string): Promise<TodoResult> {
    return inDataTransaction(async () => recordIfDone(instance, await instanceService.move(instance, day)));
  },

  /** One-off to-dos only: recurring occurrences cannot be unplanned. */
  unplan(instance: TodoInstance): Promise<TodoResult> {
    return inDataTransaction(async () => recordIfDone(instance, await todoService.unschedule(instance.id)));
  },
};
