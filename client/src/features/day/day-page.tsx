import {
  addDaysToLocalDate,
  getOverdueTodos,
  getTodosForDay,
  minutesSinceMidnight,
  toLocalDate,
  weekRange,
} from '@todoapp/shared';
import { PeriodNavigator } from '../../components/period-navigator';
import { useCategories } from '../../hooks/use-categories';
import { useNow } from '../../hooks/use-clock';
import { useCalendarEventSlots } from '../../hooks/use-calendar-events';
import { usePrayerSchedule } from '../../hooks/use-prayers';
import { useTodoInstances, useTodos } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatDayMonth, formatWeekday } from '../../i18n/format';
import { useNavigation } from '../../navigation/navigation';
import { GoalProgressList } from '../goals/goal-progress-list';
import { PrayerChecklist } from '../prayers/prayer-checklist';
import { DaySummary } from './day-summary';
import { MyDay } from './my-day';
import { OverdueList } from './overdue-list';
import styles from './day-page.module.css';

export function DayPage() {
  const now = useNow();
  const today = toLocalDate(now);
  const navigation = useNavigation();
  const day = navigation.date ?? today;
  const week = weekRange(day);
  const todos = useTodos();
  const weekInstances = useTodoInstances(week);
  const categories = useCategories();
  const prayers = usePrayerSchedule({ start: day, end: day });
  const events = useCalendarEventSlots({ start: day, end: day });

  if (todos === undefined || weekInstances === undefined || categories === undefined) {
    return null;
  }

  const isToday = day === today;
  const nowMinutes = minutesSinceMidnight(now);
  const dayTodos = getTodosForDay(weekInstances, day);
  const dayPrayers = prayers.get(day) ?? [];
  const overdueTodos = isToday ? getOverdueTodos(todos, today) : [];
  const goToDay = (newDay: string) => navigation.setDate(newDay === today ? null : newDay);
  const weekday = formatWeekday(day);

  return (
    <div className={styles.page}>
      <PeriodNavigator
        eyebrow={isToday ? fr.day.weekdayToday(weekday) : weekday}
        title={formatDayMonth(day)}
        previousLabel={fr.day.previousDay}
        nextLabel={fr.day.nextDay}
        onPrevious={() => goToDay(addDaysToLocalDate(day, -1))}
        onNext={() => goToDay(addDaysToLocalDate(day, 1))}
        current={isToday ? undefined : { label: fr.day.backToToday, onClick: () => goToDay(today) }}
      />
      <DaySummary dayTodos={dayTodos} nowMinutes={isToday ? nowMinutes : null} categories={categories} />
      <div className={styles.columns}>
        <div className={styles.main}>
          {dayPrayers.length > 0 && <PrayerChecklist entries={dayPrayers} />}
          {overdueTodos.length > 0 && <OverdueList todos={overdueTodos} categories={categories} today={today} />}
          <MyDay
            dayTodos={dayTodos}
            categories={categories}
            today={today}
            nowMinutes={isToday ? nowMinutes : null}
            prayers={dayPrayers}
            events={events.get(day) ?? []}
          />
        </div>
        <aside className={styles.aside}>
          <GoalProgressList period="week" range={week} instances={weekInstances} categories={categories} />
        </aside>
      </div>
    </div>
  );
}
