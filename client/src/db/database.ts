import Dexie, { type EntityTable } from 'dexie';
import type { Category, Setting, Todo, TodoOccurrence } from '@todoapp/shared';
import { DB_NAME } from '../config/constants';

/** Device-local state, never synced. */
export interface MetaEntry {
  key: string;
  value: string;
}

class AppDatabase extends Dexie {
  categories!: EntityTable<Category, 'id'>;
  settings!: EntityTable<Setting, 'key'>;
  meta!: EntityTable<MetaEntry, 'key'>;
  todos!: EntityTable<Todo, 'id'>;
  occurrences!: EntityTable<TodoOccurrence, 'id'>;

  constructor() {
    super(DB_NAME);
    this.version(1).stores({
      categories: 'id, parentId, updatedAt',
      settings: 'key, updatedAt',
      meta: 'key',
    });
    this.version(2).stores({
      todos: 'id, categoryId, scheduledDate, dueDate, updatedAt',
    });
    this.version(3)
      .stores({})
      .upgrade((transaction) =>
        transaction
          .table<Todo>('todos')
          .toCollection()
          .modify((todo) => {
            todo.scheduledStart ??= null;
          }),
      );
    this.version(4)
      .stores({
        occurrences: 'id, todoId, updatedAt',
      })
      .upgrade((transaction) =>
        transaction
          .table<Todo>('todos')
          .toCollection()
          .modify((todo) => {
            todo.recurrence ??= null;
          }),
      );
  }
}

export const db = new AppDatabase();

/** Runs work atomically across categories, to-dos and occurrences. */
export function inDataTransaction<T>(work: () => Promise<T>): Promise<T> {
  return db.transaction('rw', [db.categories, db.todos, db.occurrences], work);
}
