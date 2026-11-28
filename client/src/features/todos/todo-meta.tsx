import { isTodoOverdue, type Category, type TodoInstance } from '@todoapp/shared';
import { CategoryBadge } from '../../components/category-badge';
import { fr } from '../../i18n/fr';
import { formatDuration, formatShortDate } from '../../i18n/format';
import styles from './todo-meta.module.css';

interface TodoMetaProps {
  todo: TodoInstance;
  categories: readonly Category[];
  today: string;
  /** In a single-day view the planned day is implied: only the start time is shown. */
  timeOnly: boolean;
  /** The start time is already shown next to the item (day timeline). */
  hideTime?: boolean;
}

function ScheduleChip({ todo, timeOnly, hideTime }: Pick<TodoMetaProps, 'todo' | 'timeOnly' | 'hideTime'>) {
  if (todo.recurrence !== null && todo.occurrenceDate === null && todo.scheduledDate !== null) {
    const time = todo.scheduledStart === null ? '' : ` · ${todo.scheduledStart}`;
    return <span className={styles.chip}>🔁 {fr.recurrence.describe(todo.recurrence, todo.scheduledDate)}{time}</span>;
  }
  const repeat = todo.recurrence !== null ? '🔁 ' : '';
  if (timeOnly) {
    const start = hideTime ? null : todo.scheduledStart;
    return start === null && !repeat ? null : (
      <span className={styles.chip}>{`${repeat}${start ?? ''}`.trim()}</span>
    );
  }
  return todo.scheduledDate === null ? null : (
    <span className={styles.chip}>
      {repeat}
      {fr.todos.scheduled(formatShortDate(todo.scheduledDate), todo.scheduledStart)}
    </span>
  );
}

/** Category, priority, due date, schedule or repetition, and estimate of a to-do, as small chips. */
export function TodoMeta({ todo, categories, today, timeOnly, hideTime = false }: TodoMetaProps) {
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
      <ScheduleChip todo={todo} timeOnly={timeOnly} hideTime={hideTime} />
      {todo.estimatedMinutes !== null && (
        <span className={styles.chip}>{formatDuration(todo.estimatedMinutes)}</span>
      )}
    </div>
  );
}
