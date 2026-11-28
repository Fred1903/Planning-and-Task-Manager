import { useState } from 'react';
import {
  addDaysToLocalDate,
  getOverdueTodos,
  getTodosForDay,
  minutesSinceMidnight,
  toLocalDate,
} from '@todoapp/shared';
import { PeriodNavigator } from '../../components/period-navigator';
import { useCategories } from '../../hooks/use-categories';
import { useNow } from '../../hooks/use-clock';
import { useCalendarEventSlots } from '../../hooks/use-calendar-events';
import { usePrayerSchedule } from '../../hooks/use-prayers';
import { useTodoInstances, useTodos } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatLongDate } from '../../i18n/format';
import { useNavigation } from '../../navigation/navigation';
import { TodoDialog } from '../calendar/todo-dialog';
import { QuickAdd } from '../todos/quick-add';
import { DayChecklist } from './day-checklist';
import { DaySummary } from './day-summary';
import { DayTimeline } from './day-timeline';
import { OverdueList } from './overdue-list';
import styles from './day-page.module.css';

export function DayPage() {
  const now = useNow();
  const today = toLocalDate(now);
  const navigation = useNavigation();
  const day = navigation.date ?? today;
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const todos = useTodos();
  const instances = useTodoInstances({ start: day, end: day });
  const categories = useCategories();
  const prayers = usePrayerSchedule({ start: day, end: day });
  const events = useCalendarEventSlots({ start: day, end: day });

  if (todos === undefined || instances === undefined || categories === undefined) {
    return null;
  }

  const isToday = day === today;
  const nowMinutes = minutesSinceMidnight(now);
  const dayTodos = getTodosForDay(instances, day);
  const overdueTodos = isToday ? getOverdueTodos(todos, today) : [];
  const editingInstance = dayTodos.find((instance) => instance.key === editingKey);
  const goToDay = (newDay: string) => navigation.setDate(newDay === today ? null : newDay);

  return (
    <div className={styles.page}>
      <PeriodNavigator
        title={formatLongDate(day)}
        previousLabel={fr.day.previousDay}
        nextLabel={fr.day.nextDay}
        onPrevious={() => goToDay(addDaysToLocalDate(day, -1))}
        onNext={() => goToDay(addDaysToLocalDate(day, 1))}
        current={isToday ? undefined : { label: fr.day.backToToday, onClick: () => goToDay(today) }}
      />
      <DaySummary dayTodos={dayTodos} nowMinutes={isToday ? nowMinutes : null} categories={categories} />
      <QuickAdd defaultCategoryId={null} scheduledDate={day} />
      {overdueTodos.length > 0 && (
        <OverdueList todos={overdueTodos} categories={categories} today={today} />
      )}
      <div className={styles.columns}>
        <DayChecklist dayTodos={dayTodos} categories={categories} today={today} prayers={prayers.get(day) ?? []} />
        <DayTimeline
          day={day}
          dayTodos={dayTodos}
          categories={categories}
          today={today}
          nowMinutes={nowMinutes}
          prayers={prayers}
          events={events}
          onSelect={setEditingKey}
        />
      </div>
      {editingInstance && <TodoDialog instance={editingInstance} onClose={() => setEditingKey(null)} />}
    </div>
  );
}
