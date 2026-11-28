import { getCategoryColor, type Category, type TodoInstance } from '@todoapp/shared';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { useCalendarDraggable } from './dnd/use-calendar-dnd';
import styles from './agenda-item.module.css';

interface AgendaItemProps {
  instance: TodoInstance;
  categories: readonly Category[];
  onSelect: (instanceKey: string) => void;
}

/** Compact to-do row for calendars: checkbox, time, colored title. The title is the drag handle. */
export function AgendaItem({ instance, categories, onSelect }: AgendaItemProps) {
  const { setInstanceCompleted } = useTodoActions();
  const color = getCategoryColor(instance.categoryId, categories);
  const { ref, dragProps, isDragging } = useCalendarDraggable({ kind: 'instance', instance, color });
  const isDone = instance.completedAt !== null;

  return (
    <div
      className={styles.item}
      data-done={isDone}
      data-priority={instance.priority}
      data-dragging={isDragging}
      style={{ '--category-color': color }}
    >
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={isDone}
        aria-label={isDone ? fr.todos.markOpen(instance.title) : fr.todos.markDone(instance.title)}
        onChange={(event) => void setInstanceCompleted(instance, event.target.checked)}
      />
      <button ref={ref} {...dragProps} type="button" className={styles.label} onClick={() => onSelect(instance.key)}>
        {instance.scheduledStart && <span className={styles.time}>{instance.scheduledStart}</span>}
        <span className={styles.title}>{instance.title}</span>
      </button>
    </div>
  );
}
