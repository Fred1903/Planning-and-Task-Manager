import { MINUTES_PER_HOUR, type Category, type TimelineBlock, type TodoInstance } from '@todoapp/shared';
import { useCalendarDroppable } from './dnd/use-calendar-dnd';
import { TimeGridBlock } from './time-grid-block';
import styles from './time-grid.module.css';

interface TimeGridColumnProps {
  day: string;
  blocks: readonly TimelineBlock<TodoInstance>[];
  startHour: number;
  hourCount: number;
  /** Offset of the "now" line in hours from the top, or null when not shown. */
  nowOffset: number | null;
  categories: readonly Category[];
  onSelect: (instanceKey: string) => void;
}

/** One day of the hour grid; dropping a to-do here plans it at the drop position. */
export function TimeGridColumn({ day, blocks, startHour, hourCount, nowOffset, categories, onSelect }: TimeGridColumnProps) {
  const { ref, isOver } = useCalendarDroppable(`timed:${day}`, { kind: 'timed', day, startHour, hourCount });

  return (
    <div ref={ref} className={styles.column} data-day={day} data-over={isOver}>
      {blocks.map((block) => (
        <TimeGridBlock
          key={block.todo.key}
          block={block}
          top={block.startMinutes / MINUTES_PER_HOUR - startHour}
          categories={categories}
          onSelect={onSelect}
        />
      ))}
      {nowOffset !== null && <div className={styles.now} style={{ '--top': nowOffset }} aria-hidden />}
    </div>
  );
}
