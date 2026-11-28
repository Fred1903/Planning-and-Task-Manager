import { compareTodos, getCategoryColor, type Category, type Todo } from '@todoapp/shared';
import { useTodos } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { useCalendarDraggable } from './dnd/use-calendar-dnd';
import styles from './unplanned-panel.module.css';

function UnplannedItem({ todo, categories }: { todo: Todo; categories: readonly Category[] }) {
  const color = getCategoryColor(todo.categoryId, categories);
  const { ref, dragProps, isDragging } = useCalendarDraggable({ kind: 'unplanned', todo, color });

  return (
    <li>
      <button
        ref={ref}
        {...dragProps}
        type="button"
        className={styles.item}
        data-dragging={isDragging}
        data-priority={todo.priority}
        style={{ '--category-color': color }}
      >
        {todo.title}
      </button>
    </li>
  );
}

/** Open to-dos without a planned day, to drag onto the calendar. */
export function UnplannedPanel({ categories }: { categories: readonly Category[] }) {
  const todos = useTodos() ?? [];
  const unplanned = todos
    .filter((todo) => todo.deletedAt === null && todo.completedAt === null && todo.scheduledDate === null)
    .sort(compareTodos);

  return (
    <aside className={styles.panel}>
      <h2 className={styles.title}>{fr.calendar.unplanned.title}</h2>
      <p className={styles.hint}>{unplanned.length === 0 ? fr.calendar.unplanned.empty : fr.calendar.unplanned.hint}</p>
      <ul className={styles.list}>
        {unplanned.map((todo) => (
          <UnplannedItem key={todo.id} todo={todo} categories={categories} />
        ))}
      </ul>
    </aside>
  );
}
