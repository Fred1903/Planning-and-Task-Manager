import { groupDayTodosByPriority, type Category, type TodoInstance } from '@todoapp/shared';
import type { PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import { PrayerChecklist } from '../prayers/prayer-checklist';
import { TodoItem } from '../todos/todo-item';
import styles from './day-checklist.module.css';

interface DayChecklistProps {
  dayTodos: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
  prayers: readonly PrayerEntry[];
}

/** The day's to-dos with checkboxes, grouped from fixed obligations to optional goals. */
export function DayChecklist({ dayTodos, categories, today, prayers }: DayChecklistProps) {
  const groups = groupDayTodosByPriority(dayTodos);

  return (
    <section className={styles.checklist}>
      <h2 className={styles.title}>{fr.day.checklistTitle}</h2>
      {prayers.length > 0 && <PrayerChecklist entries={prayers} />}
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
    </section>
  );
}
