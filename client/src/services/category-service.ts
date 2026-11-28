import {
  collectCategoryAndChildIds,
  validateCategoryInput,
  type Category,
  type CategoryChanges,
  type CategoryInput,
  type CategoryResult,
} from '@todoapp/shared';
import { categoryRepository } from '../db/category-repository';
import { inDataTransaction } from '../db/database';
import { goalRepository } from '../db/goal-repository';
import { todoRepository } from '../db/todo-repository';
import { newSyncFields, nowIso } from './record-factory';

/** What happens to the to-dos of a deleted category. */
export type AttachedTodoAction = 'detach' | 'delete';

function normalize<T extends CategoryChanges>(input: T): T {
  const icon = input.icon?.trim() ?? '';
  return { ...input, name: input.name.trim(), icon: icon.length > 0 ? icon : null };
}

export const categoryService = {
  listAll(): Promise<Category[]> {
    return categoryRepository.getAll();
  },

  create(input: CategoryInput): Promise<CategoryResult> {
    return categoryRepository.inTransaction(async () => {
      const normalized = normalize(input);
      const errors = validateCategoryInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      await categoryRepository.save({ ...newSyncFields(), ...normalized });
      return { ok: true };
    });
  },

  update(id: string, changes: CategoryChanges): Promise<CategoryResult> {
    return categoryRepository.inTransaction(async () => {
      const current = await categoryRepository.getById(id);
      if (current === undefined || current.deletedAt !== null) {
        return { ok: false, errors: ['categoryNotFound'] };
      }
      const normalized = normalize(changes);
      const errors = validateCategoryInput(
        { ...normalized, parentId: current.parentId },
        await categoryRepository.getAll(),
        id,
      );
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      await categoryRepository.save({ ...current, ...normalized, updatedAt: nowIso() });
      return { ok: true };
    });
  },

  /** Number of active to-dos attached to the category or its sub-categories. */
  async countAttachedTodos(id: string): Promise<number> {
    const ids = collectCategoryAndChildIds(id, await categoryRepository.getAll());
    return (await todoRepository.getActiveByCategoryIds(ids)).length;
  },

  /**
   * Soft-deletes the category, its sub-categories and their goals,
   * and detaches or deletes their to-dos.
   */
  remove(id: string, todoAction: AttachedTodoAction): Promise<void> {
    return inDataTransaction(async () => {
      const all = await categoryRepository.getAll();
      const ids = collectCategoryAndChildIds(id, all);
      const idSet = new Set(ids);
      const now = nowIso();
      await categoryRepository.saveMany(
        all
          .filter((category) => idSet.has(category.id))
          .map((category) => ({ ...category, deletedAt: now, updatedAt: now })),
      );
      const todos = await todoRepository.getActiveByCategoryIds(ids);
      await todoRepository.saveMany(
        todos.map((todo) =>
          todoAction === 'delete'
            ? { ...todo, deletedAt: now, updatedAt: now }
            : { ...todo, categoryId: null, updatedAt: now },
        ),
      );
      const goals = (await goalRepository.getAll()).filter((goal) => goal.deletedAt === null && idSet.has(goal.categoryId));
      await goalRepository.saveMany(goals.map((goal) => ({ ...goal, deletedAt: now, updatedAt: now })));
    });
  },
};
