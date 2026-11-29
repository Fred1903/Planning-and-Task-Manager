import { createHash } from 'node:crypto';
import {
  addDaysToLocalDate,
  buildWeekReview,
  occurrenceId,
  toLocalDate,
  weekRange,
  type Category,
  type Goal,
  type SyncEnvelope,
  type Todo,
  type TodoOccurrence,
  type WeeklyReview,
} from '@todoapp/shared';
import {
  CURRENT_WEEK_TODOS,
  DEMO_CATEGORIES,
  DEMO_GOALS,
  OVERDUE_TITLE,
  PAST_WEEK_RATES,
  PAST_WEEK_TODOS,
  RECURRING_TODOS,
  TODAY_TODOS,
  UNPLANNED_TODOS,
  type DemoCategoryKey,
  type TimedSpec,
} from './demo-content';

const DAYS_PER_WEEK = 7;
const PERCENT = 100;

/** Stable UUID per demo item: re-running the script updates the same records instead of duplicating them. */
export function demoId(key: string): string {
  const hash = createHash('sha256').update(`todoapp-demo:${key}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

/** Ids of past-week reviews written by the demo (one per week). */
export const pastReviewIds = (today: string) =>
  PAST_WEEK_RATES.map((_, index) => `review:${addDaysToLocalDate(weekRange(today).start, -DAYS_PER_WEEK * (index + 1))}`);

export function buildDemoRecords(existing: readonly Category[], now: Date): SyncEnvelope[] {
  const stamp = now.toISOString();
  const today = toLocalDate(now);
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const monday = weekRange(today).start;
  const base = (id: string) => ({ id, createdAt: stamp, updatedAt: stamp, deletedAt: null });
  const doneAt = (date: string, time: string | null) => new Date(`${date}T${time ?? '12:00'}:00`).toISOString();
  const isPast = (date: string, time: string | null) => date < today || (date === today && time !== null && time < nowTime);

  // Reuse the user's categories with the same name; create only the missing ones.
  const categoryIds = new Map<DemoCategoryKey, string>();
  const categories: Category[] = [];
  for (const spec of DEMO_CATEGORIES) {
    const parentId = spec.parent === null ? null : (categoryIds.get(spec.parent) ?? null);
    const found = existing.find(
      (category) => category.deletedAt === null && category.parentId === parentId && category.name.toLowerCase() === spec.name.toLowerCase(),
    );
    if (found) {
      categoryIds.set(spec.key, found.id);
      continue;
    }
    const category: Category = { ...base(demoId(`category:${spec.key}`)), name: spec.name, color: spec.color, icon: spec.icon, parentId };
    categoryIds.set(spec.key, category.id);
    categories.push(category);
  }
  const categoryOf = (key: DemoCategoryKey | null) => (key === null ? null : (categoryIds.get(key) ?? null));

  const todo = (key: string, fields: Partial<Todo> & Pick<Todo, 'title'>): Todo => ({
    ...base(demoId(`todo:${key}`)),
    categoryId: null,
    priority: 'important',
    dueDate: null,
    scheduledDate: null,
    scheduledStart: null,
    estimatedMinutes: null,
    recurrence: null,
    completedAt: null,
    actualMinutes: null,
    ...fields,
  });
  const timed = (key: string, date: string, [, start, minutes, title, category, priority]: TimedSpec, done: boolean) =>
    todo(key, {
      title,
      categoryId: categoryOf(category),
      priority,
      scheduledDate: date,
      scheduledStart: start,
      estimatedMinutes: minutes,
      completedAt: done ? doneAt(date, start) : null,
    });

  const todos: Todo[] = [
    // "Préparer l'exposé" is left undone so the day view shows a to-do to postpone.
    ...CURRENT_WEEK_TODOS.map((spec, index) => {
      const date = addDaysToLocalDate(monday, spec[0]);
      return timed(`week:${index}`, date, spec, index !== 2 && isPast(date, spec[1]));
    }),
    ...TODAY_TODOS.map(([start, minutes, title, category, priority], index) =>
      timed(`today:${index}`, today, [0, start, minutes, title, category, priority], isPast(today, start)),
    ),
    todo('overdue', { title: OVERDUE_TITLE, scheduledDate: addDaysToLocalDate(today, -1), estimatedMinutes: 30 }),
    ...UNPLANNED_TODOS.map(([title, category, priority, dueIn, estimate], index) =>
      todo(`unplanned:${index}`, {
        title,
        categoryId: categoryOf(category),
        priority,
        dueDate: dueIn === null ? null : addDaysToLocalDate(today, dueIn),
        estimatedMinutes: estimate,
      }),
    ),
  ];

  // Recurring series start this Monday; past occurrences are mostly checked.
  const occurrences: TodoOccurrence[] = [];
  RECURRING_TODOS.forEach((spec, seriesIndex) => {
    const series = todo(`recurring:${seriesIndex}`, {
      title: spec.title,
      categoryId: categoryOf(spec.category),
      priority: spec.priority,
      scheduledDate: monday,
      scheduledStart: spec.start,
      estimatedMinutes: spec.minutes,
      recurrence: { frequency: spec.weekdays.length === 0 ? 'daily' : 'weekly', interval: 1, weekdays: spec.weekdays, until: null },
    });
    todos.push(series);
    for (let day = 0; day < DAYS_PER_WEEK; day += 1) {
      const date = addDaysToLocalDate(monday, day);
      const weekday = day + 1;
      const occurs = spec.weekdays.length === 0 || spec.weekdays.some((value) => value === weekday);
      if (!occurs || !isPast(date, spec.start) || (day + seriesIndex) % 4 === 0) continue;
      const id = occurrenceId(series.id, date);
      occurrences.push({ ...base(id), todoId: series.id, occurrenceDate: date, completedAt: doneAt(date, spec.start), actualMinutes: null, cancelled: false, changes: {} });
    }
  });

  const goals: Goal[] = DEMO_GOALS.map(([category, unit, target, period], index) => ({
    ...base(demoId(`goal:${index}`)),
    categoryId: categoryOf(category) ?? '',
    unit,
    target,
    period,
    beforeWeekday: null,
  }));

  // Past weeks: one-off to-dos and their frozen weekly reviews, for the history charts.
  const allCategories = [...existing, ...categories];
  const reviews: WeeklyReview[] = PAST_WEEK_RATES.map((rate, weekIndex) => {
    const weekStart = addDaysToLocalDate(monday, -DAYS_PER_WEEK * (weekIndex + 1));
    const weekTodos = PAST_WEEK_TODOS.map((spec, index) => {
      const done = ((index * 37 + weekIndex * 11) % PERCENT) / PERCENT < rate;
      return timed(`past:${weekIndex}:${index}`, addDaysToLocalDate(weekStart, spec[0]), spec, done);
    });
    const snapshot = buildWeekReview(weekTodos, goals, allCategories, weekRange(weekStart));
    // Undone ones were dealt with during that week's review (deleted), so they are not overdue today.
    todos.push(...weekTodos.map((item) => (item.completedAt === null ? { ...item, deletedAt: stamp } : item)));
    return { ...base(`review:${weekStart}`), weekStart, snapshot, postponedCount: weekIndex % 3 };
  });

  const envelope = (collection: SyncEnvelope['collection']) => (record: { id: string }): SyncEnvelope => ({
    collection,
    id: record.id,
    updatedAt: stamp,
    data: record,
  });
  return [
    ...categories.map(envelope('categories')),
    ...todos.map(envelope('todos')),
    ...occurrences.map(envelope('occurrences')),
    ...goals.map(envelope('goals')),
    ...reviews.map(envelope('reviews')),
  ];
}
