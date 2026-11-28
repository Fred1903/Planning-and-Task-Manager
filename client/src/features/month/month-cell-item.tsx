import { getCategoryColor, type Category, type TodoInstance } from '@todoapp/shared';
import { useCalendarDraggable } from '../calendar/dnd/use-calendar-dnd';
import styles from './month-grid.module.css';

interface MonthCellItemProps {
  instance: TodoInstance;
  categories: readonly Category[];
  onSelect: (instanceKey: string) => void;
}

/** A to-do in a month cell: a colored pill on desktop, a colored dot on mobile. Drag to another day. */
export function MonthCellItem({ instance, categories, onSelect }: MonthCellItemProps) {
  const color = getCategoryColor(instance.categoryId, categories);
  const { ref, dragProps, isDragging } = useCalendarDraggable({ kind: 'instance', instance, color });

  return (
    <button
      ref={ref}
      {...dragProps}
      type="button"
      className={styles.item}
      data-done={instance.completedAt !== null}
      data-priority={instance.priority}
      data-dragging={isDragging}
      title={instance.title}
      onClick={() => onSelect(instance.key)}
      style={{ '--category-color': color }}
    >
      {instance.scheduledStart && <span className={styles.itemTime}>{instance.scheduledStart}</span>}
      <span className={styles.itemTitle}>{instance.title}</span>
    </button>
  );
}
