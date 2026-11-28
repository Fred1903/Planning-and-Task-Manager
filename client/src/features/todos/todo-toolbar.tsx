import { CATEGORY_FILTER_ALL, CATEGORY_FILTER_NONE, type TodoGroupBy } from '@todoapp/shared';
import { CategorySelect } from '../../components/category-select';
import { fr } from '../../i18n/fr';
import styles from './todo-toolbar.module.css';

const GROUP_BY_OPTIONS: readonly TodoGroupBy[] = ['category', 'dueDate', 'priority'];

function isGroupBy(value: string): value is TodoGroupBy {
  return GROUP_BY_OPTIONS.some((option) => option === value);
}

interface TodoToolbarProps {
  groupBy: TodoGroupBy;
  onGroupByChange: (groupBy: TodoGroupBy) => void;
  categoryFilter: string;
  onCategoryFilterChange: (filter: string) => void;
  showCompleted: boolean;
  onShowCompletedChange: (show: boolean) => void;
  completedCount: number;
}

export function TodoToolbar(props: TodoToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <label className={styles.field}>
        <span className={styles.label}>{fr.todos.groupBy}</span>
        <select
          value={props.groupBy}
          onChange={(event) => isGroupBy(event.target.value) && props.onGroupByChange(event.target.value)}
        >
          {GROUP_BY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {fr.todos.groupByLabels[option]}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span className={styles.label}>{fr.todos.filterCategory}</span>
        <CategorySelect
          value={props.categoryFilter}
          onChange={props.onCategoryFilterChange}
          leadingOptions={[
            { value: CATEGORY_FILTER_ALL, label: fr.todos.allCategories },
            { value: CATEGORY_FILTER_NONE, label: fr.categories.none },
          ]}
        />
      </label>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={props.showCompleted}
          onChange={(event) => props.onShowCompletedChange(event.target.checked)}
        />
        {fr.todos.showCompleted(props.completedCount)}
      </label>
    </div>
  );
}
