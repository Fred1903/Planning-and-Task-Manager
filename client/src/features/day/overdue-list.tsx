import { toSeriesInstance, type Category, type Todo } from '@todoapp/shared';
import { useReviewActions } from '../../hooks/use-reviews';
import { fr } from '../../i18n/fr';
import { TodoItem } from '../todos/todo-item';
import styles from './overdue-list.module.css';

interface OverdueListProps {
  todos: readonly Todo[];
  categories: readonly Category[];
  today: string;
}

/** Unfinished one-off to-dos from previous days. Never moved automatically: the user decides. */
export function OverdueList({ todos, categories, today }: OverdueListProps) {
  const { postponeTo } = useReviewActions();

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>
        {fr.day.overdueTitle}
        <span className={styles.count}>{todos.length}</span>
      </h2>
      <p className={styles.hint}>{fr.day.overdueHint}</p>
      <ul className={styles.list}>
        {todos.map((todo) => (
          <li key={todo.id}>
            <TodoItem
              instance={toSeriesInstance(todo)}
              categories={categories}
              today={today}
              extraAction={{ label: fr.day.moveToToday, onClick: () => void postponeTo(toSeriesInstance(todo), today) }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
