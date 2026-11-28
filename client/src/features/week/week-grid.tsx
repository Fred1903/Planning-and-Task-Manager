import { TimeGrid } from '../calendar/time-grid';
import type { WeekCalendarProps } from './week-agenda';
import { WeekHeaderCell } from './week-header-cell';
import styles from './week-grid.module.css';

/** Desktop week: day headers with untimed to-dos, above a 7-column hour grid. */
export function WeekGrid({ days, categories, today, nowMinutes, prayers, onSelect, onOpenDay }: WeekCalendarProps & { nowMinutes: number }) {
  return (
    <div className={styles.week}>
      <div className={styles.headers}>
        {days.map(({ day, todos }) => (
          <WeekHeaderCell
            key={day}
            day={day}
            todos={todos}
            categories={categories}
            today={today}
            onSelect={onSelect}
            onOpenDay={onOpenDay}
          />
        ))}
      </div>
      <TimeGrid columns={days} categories={categories} today={today} nowMinutes={nowMinutes} prayers={prayers} onSelect={onSelect} />
    </div>
  );
}
