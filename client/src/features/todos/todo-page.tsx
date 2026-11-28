import { useMemo, useState } from 'react';
import {
  CATEGORY_FILTER_ALL,
  CATEGORY_FILTER_NONE,
  filterTodos,
  groupTodos,
  type TodoGroupBy,
} from '@todoapp/shared';
import { useCategories } from '../../hooks/use-categories';
import { useTodos } from '../../hooks/use-todos';
import { useToday } from '../../hooks/use-clock';
import { fr } from '../../i18n/fr';
import { QuickAdd } from './quick-add';
import { TodoGroupSection } from './todo-group-section';
import { TodoToolbar } from './todo-toolbar';
import styles from './todo-page.module.css';

export function TodoPage() {
  const todos = useTodos();
  const categories = useCategories();
  const today = useToday();
  const [groupBy, setGroupBy] = useState<TodoGroupBy>('category');
  const [selectedFilter, setCategoryFilter] = useState(CATEGORY_FILTER_ALL);
  const [showCompleted, setShowCompleted] = useState(false);

  const filterTargetsActiveCategory = categories?.some(
    (category) => category.id === selectedFilter && category.deletedAt === null,
  );
  const categoryFilter =
    selectedFilter === CATEGORY_FILTER_NONE || filterTargetsActiveCategory
      ? selectedFilter
      : CATEGORY_FILTER_ALL;

  const groups = useMemo(() => {
    if (todos === undefined || categories === undefined) {
      return [];
    }
    const visible = filterTodos(todos, { category: categoryFilter, showCompleted }, categories);
    return groupTodos(visible, groupBy, categories, today);
  }, [todos, categories, categoryFilter, showCompleted, groupBy, today]);

  if (todos === undefined || categories === undefined) {
    return null;
  }

  const activeTodos = todos.filter((todo) => todo.deletedAt === null);
  const completedCount = activeTodos.filter((todo) => todo.completedAt !== null).length;
  const isFiltered = categoryFilter !== CATEGORY_FILTER_ALL;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{fr.todos.title}</h1>
      <QuickAdd
        defaultCategoryId={isFiltered && categoryFilter !== CATEGORY_FILTER_NONE ? categoryFilter : null}
      />
      <TodoToolbar
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        showCompleted={showCompleted}
        onShowCompletedChange={setShowCompleted}
        completedCount={completedCount}
      />
      {groups.length === 0 ? (
        <p className={styles.empty}>
          {activeTodos.length === 0 ? fr.todos.empty : fr.todos.emptyFiltered}
        </p>
      ) : (
        groups.map((group) => (
          <TodoGroupSection key={group.key} group={group} categories={categories} today={today} />
        ))
      )}
    </div>
  );
}
