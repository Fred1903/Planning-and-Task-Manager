import {
  getTimelineRange,
  layoutTimeline,
  minutesToTime,
  MINUTES_PER_HOUR,
  timeToMinutes,
  type Category,
  type TodoInstance,
} from '@todoapp/shared';
import { DEFAULT_TIMELINE_RANGE } from '../../config/constants';
import type { PrayerEntry } from '../../hooks/use-prayers';
import { TimeGridColumn } from './time-grid-column';
import styles from './time-grid.module.css';

export interface TimeGridColumnData {
  day: string;
  todos: readonly TodoInstance[];
}

interface TimeGridProps {
  columns: readonly TimeGridColumnData[];
  categories: readonly Category[];
  today: string;
  /** Current minute of the day, drawn as a line in today's column. */
  nowMinutes: number;
  /** Prayers per day, drawn above the blocks. */
  prayers: ReadonlyMap<string, PrayerEntry[]>;
  onSelect: (instanceKey: string) => void;
}

/** Hour grid with one column per day and the timed to-dos as blocks. */
export function TimeGrid({ columns, categories, today, nowMinutes, prayers, onSelect }: TimeGridProps) {
  const laidOut = columns.map((column) => ({ day: column.day, blocks: layoutTimeline(column.todos) }));
  const { startHour, endHour } = getTimelineRange(
    laidOut.flatMap((column) => column.blocks),
    DEFAULT_TIMELINE_RANGE,
    columns.flatMap((column) => (prayers.get(column.day) ?? []).map((entry) => timeToMinutes(entry.time))),
  );
  const hourCount = endHour - startHour;
  const nowOffset = nowMinutes / MINUTES_PER_HOUR - startHour;
  const isNowVisible = nowOffset >= 0 && nowOffset <= hourCount;

  return (
    <div className={styles.grid} style={{ '--hour-count': hourCount, '--column-count': columns.length }}>
      <div className={styles.labels} aria-hidden>
        {Array.from({ length: hourCount }, (_, index) => (
          <span key={index} className={styles.label} style={{ '--offset': index }}>
            {minutesToTime((startHour + index) * MINUTES_PER_HOUR)}
          </span>
        ))}
      </div>
      <div className={styles.columns}>
        {laidOut.map(({ day, blocks }) => (
          <TimeGridColumn
            key={day}
            day={day}
            blocks={blocks}
            startHour={startHour}
            hourCount={hourCount}
            nowOffset={day === today && isNowVisible ? nowOffset : null}
            categories={categories}
            prayers={prayers.get(day) ?? []}
            compactPrayers={columns.length > 1}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
