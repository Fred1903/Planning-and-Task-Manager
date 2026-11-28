import Dexie, { type EntityTable } from 'dexie';
import type {
  CalendarEvent,
  Category,
  Goal,
  PrayerCompletion,
  Setting,
  Todo,
  TodoOccurrence,
  WeeklyReview,
} from '@todoapp/shared';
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
  goals!: EntityTable<Goal, 'id'>;
  reviews!: EntityTable<WeeklyReview, 'id'>;
  prayers!: EntityTable<PrayerCompletion, 'id'>;
  /** Imported from the user's calendar by the server; read-only on devices. */
  calendarEvents!: EntityTable<CalendarEvent, 'id'>;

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
    this.version(5)
      .stores({
        goals: 'id, categoryId, updatedAt',
        reviews: 'id, weekStart, updatedAt',
      })
      .upgrade(async (transaction) => {
        await transaction
          .table<Todo>('todos')
          .toCollection()
          .modify((todo) => {
            todo.actualMinutes ??= null;
          });
        await transaction
          .table<TodoOccurrence>('occurrences')
          .toCollection()
          .modify((occurrence) => {
            occurrence.actualMinutes ??= null;
          });
      });
    this.version(6).stores({
      prayers: 'id, date, updatedAt',
    });
    this.version(7).stores({
      calendarEvents: 'id, updatedAt',
    });
  }
}

export const db = new AppDatabase();

/** Runs work atomically across the synced user data tables. */
export function inDataTransaction<T>(work: () => Promise<T>): Promise<T> {
  return db.transaction(
    'rw',
    [db.categories, db.todos, db.occurrences, db.goals, db.reviews, db.prayers, db.settings],
    work,
  );
}
