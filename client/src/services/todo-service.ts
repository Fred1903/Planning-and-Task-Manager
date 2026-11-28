import {
  addDaysToLocalDate,
  TODO_ESTIMATE_MAX_MINUTES,
  toTodoInput,
  validateTodoInput,
  type Todo,
  type TodoInput,
  type TodoResult,
} from '@todoapp/shared';
import { categoryRepository } from '../db/category-repository';
import { inDataTransaction } from '../db/database';
import { todoRepository } from '../db/todo-repository';
import { newSyncFields, nowIso } from './record-factory';

export function isValidActualMinutes(minutes: number | null): boolean {
  return minutes === null || (Number.isInteger(minutes) && minutes > 0 && minutes <= TODO_ESTIMATE_MAX_MINUTES);
}

function normalize(input: TodoInput): TodoInput {
  return { ...input, title: input.title.trim() };
}

async function updateExisting(id: string, change: (todo: Todo) => Todo): Promise<TodoResult> {
  const current = await todoRepository.getById(id);
  if (current === undefined || current.deletedAt !== null) {
    return { ok: false, errors: ['todoNotFound'] };
  }
  await todoRepository.save({ ...change(current), updatedAt: nowIso() });
  return { ok: true };
}

/** Operations on whole to-dos: one-off to-dos, or recurring series as a whole. */
export const todoService = {
  listAll(): Promise<Todo[]> {
    return todoRepository.getAll();
  },

  getById(id: string): Promise<Todo | undefined> {
    return todoRepository.getById(id);
  },

  create(input: TodoInput): Promise<TodoResult> {
    return inDataTransaction(async () => {
      const normalized = normalize(input);
      const errors = validateTodoInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      await todoRepository.save({ ...newSyncFields(), ...normalized, completedAt: null, actualMinutes: null });
      return { ok: true };
    });
  },

  update(id: string, input: TodoInput): Promise<TodoResult> {
    return inDataTransaction(async () => {
      const normalized = normalize(input);
      const errors = validateTodoInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      return updateExisting(id, (todo) => ({ ...todo, ...normalized }));
    });
  },

  /** Unchecking also clears the corrected time: an undone to-do has no time spent. */
  setCompleted(id: string, completed: boolean): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({
      ...todo,
      completedAt: completed ? nowIso() : null,
      actualMinutes: completed ? todo.actualMinutes : null,
    }));
  },

  /** Time actually spent, null = as planned. */
  setActualMinutes(id: string, actualMinutes: number | null): Promise<TodoResult> {
    if (!isValidActualMinutes(actualMinutes)) {
      return Promise.resolve({ ok: false, errors: ['invalidEstimate'] });
    }
    return updateExisting(id, (todo) => ({ ...todo, actualMinutes }));
  },

  /** Puts the to-do back in the unplanned list. */
  unschedule(id: string): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({ ...todo, scheduledDate: null, scheduledStart: null }));
  },

  /** Plans the to-do on a day. `start` undefined keeps its current time slot. */
  schedule(id: string, day: string, start?: string | null): Promise<TodoResult> {
    return inDataTransaction(async () => {
      const current = await todoRepository.getById(id);
      if (current === undefined || current.deletedAt !== null) {
        return { ok: false, errors: ['todoNotFound'] };
      }
      const scheduledStart = start === undefined ? current.scheduledStart : start;
      return todoService.update(id, { ...toTodoInput(current), scheduledDate: day, scheduledStart });
    });
  },

  /** Ends a recurring series on the day before `date`. */
  endSeriesBefore(id: string, date: string): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({
      ...todo,
      recurrence: todo.recurrence && { ...todo.recurrence, until: addDaysToLocalDate(date, -1) },
    }));
  },

  remove(id: string): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({ ...todo, deletedAt: nowIso() }));
  },
};
