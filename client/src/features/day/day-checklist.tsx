import { groupDayTodosByPriority, type Category, type TodoInstance } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { TodoItem } from '../todos/todo-item';
import styles from './day-checklist.module.css';

interface DayChecklistProps {
  dayTodos: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
}

/** The day's to-dos with checkboxes, grouped from fixed obligations to optional goals. */
export function DayChecklist({ dayTodos, categories, today }: DayChecklistProps) {
  const groups = groupDayTodosByPriority(dayTodos);

  return (
    <div className={styles.checklist}>
      {groups.length === 0 && <p className={styles.empty}>{fr.day.checklistEmpty}</p>}
      {groups.map((group) => (
        <div key={group.priority} className={styles.group} data-priority={group.priority}>
          <h3 className={styles.groupTitle}>
            {fr.day.priorityGroupLabels[group.priority]}
            <span className={styles.count}>{group.todos.length}</span>
          </h3>
          <ul className={styles.list}>
            {group.todos.map((todo) => (
              <li key={todo.key}>
                <TodoItem instance={todo} categories={categories} today={today} inDayView />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
