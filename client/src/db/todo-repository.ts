import type { Todo } from '@todoapp/shared';
import { db } from './database';

export const todoRepository = {
  getAll(): Promise<Todo[]> {
    return db.todos.toArray();
  },

  getById(id: string): Promise<Todo | undefined> {
    return db.todos.get(id);
  },

  getActiveByCategoryIds(categoryIds: readonly string[]): Promise<Todo[]> {
    return db.todos
      .where('categoryId')
      .anyOf([...categoryIds])
      .filter((todo) => todo.deletedAt === null)
      .toArray();
  },

  async save(todo: Todo): Promise<void> {
    await db.todos.put(todo);
  },

  async saveMany(todos: readonly Todo[]): Promise<void> {
    await db.todos.bulkPut([...todos]);
  },
};
