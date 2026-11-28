import { groupDayTodosByPriority, type Category, type Todo } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { TodoItem } from '../todos/todo-item';
import styles from './day-checklist.module.css';

interface DayChecklistProps {
  dayTodos: readonly Todo[];
  categories: readonly Category[];
  today: string;
}

/** The day's to-dos with checkboxes, grouped from fixed obligations to optional goals. */
export function DayChecklist({ dayTodos, categories, today }: DayChecklistProps) {
  const groups = groupDayTodosByPriority(dayTodos);

  return (
    <section className={styles.checklist}>
      <h2 className={styles.title}>{fr.day.checklistTitle}</h2>
      {groups.map((group) => (
        <div key={group.priority} className={styles.group} data-priority={group.priority}>
          <h3 className={styles.groupTitle}>
            {fr.day.priorityGroupLabels[group.priority]}
            <span className={styles.count}>{group.todos.length}</span>
          </h3>
          <ul className={styles.list}>
            {group.todos.map((todo) => (
              <li key={todo.id}>
                <TodoItem todo={todo} categories={categories} today={today} inDayView />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
