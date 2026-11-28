import { useState } from 'react';
import {
  getOverdueTodos,
  getTodosForDay,
  minutesSinceMidnight,
  toLocalDate,
} from '@todoapp/shared';
import { useCategories } from '../../hooks/use-categories';
import { useNow } from '../../hooks/use-clock';
import { useTodos } from '../../hooks/use-todos';
import { QuickAdd } from '../todos/quick-add';
import { DayChecklist } from './day-checklist';
import { DayNavigator } from './day-navigator';
import { DaySummary } from './day-summary';
import { DayTimeline } from './day-timeline';
import { OverdueList } from './overdue-list';
import { TodoDialog } from './todo-dialog';
import styles from './day-page.module.css';

export function DayPage() {
  const now = useNow();
  const today = toLocalDate(now);
  /** null = follow today, also after midnight. */
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const todos = useTodos();
  const categories = useCategories();

  if (todos === undefined || categories === undefined) {
    return null;
  }

  const day = selectedDay ?? today;
  const isToday = day === today;
  const nowMinutes = isToday ? minutesSinceMidnight(now) : null;
  const dayTodos = getTodosForDay(todos, day);
  const overdueTodos = isToday ? getOverdueTodos(todos, today) : [];
  const editingTodo = todos.find((todo) => todo.id === editingId && todo.deletedAt === null);

  return (
    <div className={styles.page}>
      <DayNavigator
        day={day}
        today={today}
        onChange={(newDay) => setSelectedDay(newDay === today ? null : newDay)}
      />
      <DaySummary dayTodos={dayTodos} nowMinutes={nowMinutes} categories={categories} />
      <QuickAdd defaultCategoryId={null} scheduledDate={day} />
      {overdueTodos.length > 0 && (
        <OverdueList todos={overdueTodos} categories={categories} today={today} />
      )}
      <div className={styles.columns}>
        <DayChecklist dayTodos={dayTodos} categories={categories} today={today} />
        <DayTimeline
          dayTodos={dayTodos}
          categories={categories}
          nowMinutes={nowMinutes}
          onSelect={setEditingId}
        />
      </div>
      {editingTodo && <TodoDialog todo={editingTodo} onClose={() => setEditingId(null)} />}
    </div>
  );
}
