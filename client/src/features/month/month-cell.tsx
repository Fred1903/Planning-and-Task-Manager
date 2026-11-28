import { parseLocalDate, type CalendarEventSlot, type Category, type TodoInstance } from '@todoapp/shared';
import { MONTH_CELL_MAX_ITEMS } from '../../config/constants';
import { fr } from '../../i18n/fr';
import { formatLongDate } from '../../i18n/format';
import { useCalendarDroppable } from '../calendar/dnd/use-calendar-dnd';
import { EventChips } from '../calendar/event-chips';
import { MonthCellItem } from './month-cell-item';
import styles from './month-grid.module.css';

export interface MonthCellData {
  day: string;
  inMonth: boolean;
  todos: readonly TodoInstance[];
  /** To-dos planned on another day but due this day. */
  deadlines: readonly TodoInstance[];
  /** Imported calendar events (read-only). */
  events: readonly CalendarEventSlot[];
}

interface MonthCellProps {
  cell: MonthCellData;
  categories: readonly Category[];
  today: string;
  onSelect: (instanceKey: string) => void;
  onOpenDay: (day: string) => void;
}

/** One day of the month grid. Dropping a to-do here moves it to that day, keeping its time. */
export function MonthCell({ cell, categories, today, onSelect, onOpenDay }: MonthCellProps) {
  const { day, inMonth, todos, deadlines, events } = cell;
  const { ref, isOver } = useCalendarDroppable(`month:${day}`, { kind: 'day', day, keepTime: true });
  const shownEvents = events.slice(0, MONTH_CELL_MAX_ITEMS);
  const todoRoom = MONTH_CELL_MAX_ITEMS - shownEvents.length;
  const hidden = events.length - shownEvents.length + Math.max(todos.length - todoRoom, 0);

  return (
    <div ref={ref} className={styles.cell} data-in-month={inMonth} data-today={day === today} data-over={isOver}>
      <button
        type="button"
        className={styles.dayNumber}
        aria-label={fr.calendar.week.openDay(formatLongDate(day))}
        onClick={() => onOpenDay(day)}
      >
        {parseLocalDate(day).getDate()}
      </button>
      <div className={styles.events}>
        <EventChips slots={shownEvents} />
      </div>
      <ul className={styles.items}>
        {todos.slice(0, todoRoom).map((instance) => (
          <li key={instance.key}>
            <MonthCellItem instance={instance} categories={categories} onSelect={onSelect} />
          </li>
        ))}
        {deadlines.map((instance) => (
          <li key={`deadline-${instance.key}`} className={styles.deadline} title={fr.calendar.month.deadline(instance.title)}>
            ⚑ <span className={styles.deadlineTitle}>{instance.title}</span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button type="button" className={styles.more} onClick={() => onOpenDay(day)}>
          {fr.calendar.month.more(hidden)}
        </button>
      )}
    </div>
  );
}
