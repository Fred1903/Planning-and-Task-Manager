import { useState } from 'react';
import {
  addMonthsToLocalDate,
  compareDayTodos,
  eachDay,
  getTodosForDay,
  monthGridRange,
  monthRange,
} from '@todoapp/shared';
import { PeriodNavigator } from '../../components/period-navigator';
import { useCategories } from '../../hooks/use-categories';
import { useToday } from '../../hooks/use-clock';
import { useCalendarEventSlots } from '../../hooks/use-calendar-events';
import { useTodoInstances } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatMonthTitle } from '../../i18n/format';
import { useNavigation } from '../../navigation/navigation';
import { PeriodProgress } from '../calendar/period-progress';
import { TodoDialog } from '../calendar/todo-dialog';
import { GoalProgressList } from '../goals/goal-progress-list';
import { MonthGrid } from './month-grid';
import styles from './month-page.module.css';

export function MonthPage() {
  const today = useToday();
  const navigation = useNavigation();
  const anchor = navigation.date ?? today;
  const month = monthRange(anchor);
  const grid = monthGridRange(anchor);
  const instances = useTodoInstances(grid);
  const events = useCalendarEventSlots(grid);
  const categories = useCategories();
  const [editingKey, setEditingKey] = useState<string | null>(null);

  if (instances === undefined || categories === undefined) {
    return null;
  }

  const cells = eachDay(grid).map((day) => ({
    day,
    inMonth: day >= month.start && day <= month.end,
    todos: getTodosForDay(instances, day).sort(compareDayTodos),
    deadlines: instances.filter(
      (instance) => instance.dueDate === day && instance.scheduledDate !== null && instance.scheduledDate !== day,
    ),
    events: events.get(day) ?? [],
  }));
  const monthTodos = cells.filter((cell) => cell.inMonth).flatMap((cell) => cell.todos);
  const isCurrentMonth = today >= month.start && today <= month.end;
  const editingInstance = instances.find((instance) => instance.key === editingKey);

  return (
    <div className={styles.page}>
      <PeriodNavigator
        title={formatMonthTitle(month.start)}
        previousLabel={fr.calendar.month.previous}
        nextLabel={fr.calendar.month.next}
        onPrevious={() => navigation.setDate(addMonthsToLocalDate(month.start, -1))}
        onNext={() => navigation.setDate(addMonthsToLocalDate(month.start, 1))}
        current={isCurrentMonth ? undefined : { label: fr.calendar.month.current, onClick: () => navigation.setDate(null) }}
      />
      <PeriodProgress
        todos={monthTodos}
        describe={fr.calendar.month.progress}
        emptyText={fr.calendar.month.nothingPlanned}
        label={fr.calendar.month.progressLabel}
      />
      <GoalProgressList period="month" range={month} instances={monthTodos} categories={categories} />
      <MonthGrid
        cells={cells}
        categories={categories}
        today={today}
        onSelect={setEditingKey}
        onOpenDay={(day) => navigation.goTo('day', day === today ? null : day)}
      />
      {editingInstance && <TodoDialog instance={editingInstance} onClose={() => setEditingKey(null)} />}
    </div>
  );
}
