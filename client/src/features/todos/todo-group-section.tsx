import { toSeriesInstance, type Category, type TodoGroup, type TodoGroupLabel } from '@todoapp/shared';
import { CategoryBadge } from '../../components/category-badge';
import { fr } from '../../i18n/fr';
import { TodoItem } from './todo-item';
import styles from './todo-group-section.module.css';

interface TodoGroupSectionProps {
  group: TodoGroup;
  categories: readonly Category[];
  today: string;
}

function GroupTitle({ label, categories }: { label: TodoGroupLabel; categories: readonly Category[] }) {
  switch (label.type) {
    case 'category':
      return <CategoryBadge categoryId={label.categoryId} categories={categories} />;
    case 'dueDate':
      return <>{fr.todos.dueBucketLabels[label.bucket]}</>;
    case 'priority':
      return <>{fr.todos.priorityLabels[label.priority]}</>;
  }
}

export function TodoGroupSection({ group, categories, today }: TodoGroupSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.header}>
        <GroupTitle label={group.label} categories={categories} />
        <span className={styles.count}>{group.todos.length}</span>
      </h2>
      <ul className={styles.list}>
        {group.todos.map((todo) => (
          <li key={todo.id}>
            <TodoItem instance={toSeriesInstance(todo)} categories={categories} today={today} />
          </li>
        ))}
      </ul>
    </section>
  );
}
