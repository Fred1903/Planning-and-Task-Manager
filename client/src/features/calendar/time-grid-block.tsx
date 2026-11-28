import {
  getCategoryColor,
  minutesToTime,
  MINUTES_PER_HOUR,
  type Category,
  type TimelineBlock,
  type TodoInstance,
} from '@todoapp/shared';
import { SHORT_BLOCK_MINUTES } from '../../config/constants';
import { fr } from '../../i18n/fr';
import { useCalendarDraggable } from './dnd/use-calendar-dnd';
import styles from './time-grid.module.css';

interface TimeGridBlockProps {
  block: TimelineBlock<TodoInstance>;
  /** Position from the top of the grid, in hours. */
  top: number;
  categories: readonly Category[];
  onSelect: (instanceKey: string) => void;
}

/** A timed to-do on the hour grid. Click to edit, drag to move. */
export function TimeGridBlock({ block, top, categories, onSelect }: TimeGridBlockProps) {
  const { todo, startMinutes, endMinutes, lane, laneCount } = block;
  const color = getCategoryColor(todo.categoryId, categories);
  const { ref, dragProps, isDragging } = useCalendarDraggable({ kind: 'instance', instance: todo, color });

  return (
    <button
      ref={ref}
      {...dragProps}
      type="button"
      className={styles.block}
      data-done={todo.completedAt !== null}
      data-priority={todo.priority}
      data-dragging={isDragging}
      data-short={endMinutes - startMinutes < SHORT_BLOCK_MINUTES}
      onClick={() => onSelect(todo.key)}
      style={{
        '--top': top,
        '--height': (endMinutes - startMinutes) / MINUTES_PER_HOUR,
        '--lane': lane,
        '--lane-count': laneCount,
        '--category-color': color,
      }}
    >
      <span className={styles.blockTime}>
        {fr.day.timeRange(minutesToTime(startMinutes), minutesToTime(endMinutes))}
      </span>
      <span className={styles.blockTitle}>{todo.title}</span>
    </button>
  );
}
