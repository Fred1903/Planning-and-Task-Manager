import { isTodoOverdue, type Category, type Todo } from '@todoapp/shared';
import { CategoryBadge } from '../../components/category-badge';
import { fr } from '../../i18n/fr';
import { formatDuration, formatShortDate } from '../../i18n/format';
import styles from './todo-meta.module.css';

interface TodoMetaProps {
  todo: Todo;
  categories: readonly Category[];
  today: string;
  /** In a single-day view the planned day is implied: only the start time is shown. */
  timeOnly: boolean;
}

/** Category, priority, due date, planned day and estimate of a to-do, as small chips. */
export function TodoMeta({ todo, categories, today, timeOnly }: TodoMetaProps) {
  const overdue = isTodoOverdue(todo, today);

  return (
    <div className={styles.meta}>
      <CategoryBadge categoryId={todo.categoryId} categories={categories} />
      <span className={styles.chip} data-priority={todo.priority}>
        {fr.todos.priorityLabels[todo.priority]}
      </span>
      {todo.dueDate !== null && (
        <span className={styles.chip} data-overdue={overdue}>
          {overdue
            ? fr.todos.overdue(formatShortDate(todo.dueDate))
            : fr.todos.due(formatShortDate(todo.dueDate))}
        </span>
      )}
      {timeOnly
        ? todo.scheduledStart !== null && <span className={styles.chip}>{todo.scheduledStart}</span>
        : todo.scheduledDate !== null && (
            <span className={styles.chip}>
              {fr.todos.scheduled(formatShortDate(todo.scheduledDate), todo.scheduledStart)}
            </span>
          )}
      {todo.estimatedMinutes !== null && (
        <span className={styles.chip}>{formatDuration(todo.estimatedMinutes)}</span>
      )}
    </div>
  );
}
