import { validateTodoInput, type Todo, type TodoInput, type TodoResult } from '@todoapp/shared';
import { categoryRepository } from '../db/category-repository';
import { inCategoriesAndTodosTransaction } from '../db/database';
import { todoRepository } from '../db/todo-repository';
import { newSyncFields, nowIso } from './record-factory';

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

export const todoService = {
  listAll(): Promise<Todo[]> {
    return todoRepository.getAll();
  },

  create(input: TodoInput): Promise<TodoResult> {
    return inCategoriesAndTodosTransaction(async () => {
      const normalized = normalize(input);
      const errors = validateTodoInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      await todoRepository.save({ ...newSyncFields(), ...normalized, completedAt: null });
      return { ok: true };
    });
  },

  update(id: string, input: TodoInput): Promise<TodoResult> {
    return inCategoriesAndTodosTransaction(async () => {
      const normalized = normalize(input);
      const errors = validateTodoInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      return updateExisting(id, (todo) => ({ ...todo, ...normalized }));
    });
  },

  setCompleted(id: string, completed: boolean): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({ ...todo, completedAt: completed ? nowIso() : null }));
  },

  /** Puts the to-do back in the unplanned list. */
  unschedule(id: string): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({ ...todo, scheduledDate: null, scheduledStart: null }));
  },

  /** Moves the to-do to another day, keeping its time slot. */
  reschedule(id: string, day: string): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({ ...todo, scheduledDate: day }));
  },

  remove(id: string): Promise<TodoResult> {
    return updateExisting(id, (todo) => ({ ...todo, deletedAt: nowIso() }));
  },
};
