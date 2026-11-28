import type { Category, Todo } from '@todoapp/shared';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { TodoItem } from '../todos/todo-item';
import styles from './overdue-list.module.css';

interface OverdueListProps {
  todos: readonly Todo[];
  categories: readonly Category[];
  today: string;
}

/** Unfinished to-dos from previous days. Never moved automatically: the user decides. */
export function OverdueList({ todos, categories, today }: OverdueListProps) {
  const { rescheduleTodo } = useTodoActions();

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
              todo={todo}
              categories={categories}
              today={today}
              extraAction={{ label: fr.day.moveToToday, onClick: () => void rescheduleTodo(todo.id, today) }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
