import {
  getTimelineRange,
  layoutTimeline,
  minutesToTime,
  MINUTES_PER_HOUR,
  type Category,
  type TodoInstance,
} from '@todoapp/shared';
import { DEFAULT_TIMELINE_RANGE } from '../../config/constants';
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
  onSelect: (instanceKey: string) => void;
}

/** Hour grid with one column per day and the timed to-dos as blocks. */
export function TimeGrid({ columns, categories, today, nowMinutes, onSelect }: TimeGridProps) {
  const laidOut = columns.map((column) => ({ day: column.day, blocks: layoutTimeline(column.todos) }));
  const { startHour, endHour } = getTimelineRange(
    laidOut.flatMap((column) => column.blocks),
    DEFAULT_TIMELINE_RANGE,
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
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
