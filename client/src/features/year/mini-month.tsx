import {
  eachDay,
  getDayProgress,
  parseLocalDate,
  plannedMinutesByRootCategory,
  weekRange,
  type Category,
  type DateRange,
  type TodoInstance,
} from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { formatLongDate, formatMonthName, weekdayName } from '../../i18n/format';
import { CategoryMinutesBar } from '../calendar/category-minutes-bar';
import styles from './mini-month.module.css';

const ISO_WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

interface MiniMonthProps {
  month: DateRange;
  instances: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
  importantDays: ReadonlySet<string>;
  busyDays: ReadonlySet<string>;
  onOpenMonth: () => void;
  onOpenDay: (day: string) => void;
}

export function MiniMonth({ month, instances, categories, today, importantDays, busyDays, onOpenMonth, onOpenDay }: MiniMonthProps) {
  const days = eachDay({ start: weekRange(month.start).start, end: weekRange(month.end).end });
  const progress = getDayProgress(instances);

  return (
    <section className={styles.month}>
      <header className={styles.header}>
        <button type="button" className={styles.title} onClick={onOpenMonth}>
          {formatMonthName(month.start)}
        </button>
        {progress.total > 0 && <span className={styles.count}>{fr.calendar.completion(progress.done, progress.total)}</span>}
      </header>
      <div className={styles.grid}>
        {ISO_WEEKDAYS.map((weekday) => (
          <span key={weekday} className={styles.weekday}>
            {weekdayName(weekday, 'short').charAt(0)}
          </span>
        ))}
        {days.map((day) =>
          day < month.start || day > month.end ? (
            <span key={day} />
          ) : (
            <button
              key={day}
              type="button"
              className={styles.day}
              data-today={day === today}
              data-important={importantDays.has(day)}
              data-busy={busyDays.has(day)}
              aria-label={formatLongDate(day)}
              onClick={() => onOpenDay(day)}
            >
              {parseLocalDate(day).getDate()}
            </button>
          ),
        )}
      </div>
      <CategoryMinutesBar minutes={plannedMinutesByRootCategory(instances, categories)} categories={categories} withLegend={false} />
    </section>
  );
}
