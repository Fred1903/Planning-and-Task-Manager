import { useEffect, useState, type FormEvent } from 'react';
import { CATEGORY_FILTER_NONE, type TodoError } from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategorySelect } from '../../components/category-select';
import { DEFAULT_TODO_PRIORITY } from '../../config/constants';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { ErrorList } from './error-list';
import styles from './quick-add.module.css';

interface QuickAddProps {
  defaultCategoryId: string | null;
  /** When set, the to-do is planned on this day and a start time and duration can be given. */
  scheduledDate?: string;
}

/** One-line to-do creation. The chosen category is kept to add several to-dos in a row. */
export function QuickAdd({ defaultCategoryId, scheduledDate }: QuickAddProps) {
  const { createTodo } = useTodoActions();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? CATEGORY_FILTER_NONE);
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('');
  const [errors, setErrors] = useState<TodoError[]>([]);

  useEffect(() => {
    setCategoryId(defaultCategoryId ?? CATEGORY_FILTER_NONE);
  }, [defaultCategoryId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await createTodo({
      title,
      categoryId: categoryId === CATEGORY_FILTER_NONE ? null : categoryId,
      priority: DEFAULT_TODO_PRIORITY,
      dueDate: null,
      scheduledDate: scheduledDate ?? null,
      scheduledStart: startTime === '' ? null : startTime,
      estimatedMinutes: duration === '' ? null : Number(duration),
      recurrence: null,
    });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors([]);
    setTitle('');
    setStartTime('');
    setDuration('');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.row}>
        <input
          className={styles.title}
          value={title}
          placeholder={fr.todos.quickAddPlaceholder}
          aria-label={fr.todos.titleLabel}
          onChange={(event) => setTitle(event.target.value)}
        />
        <CategorySelect
          className={styles.category}
          aria-label={fr.todos.categoryLabel}
          value={categoryId}
          onChange={setCategoryId}
          leadingOptions={[{ value: CATEGORY_FILTER_NONE, label: fr.categories.none }]}
        />
        {scheduledDate !== undefined && (
          <>
            <input
              type="time"
              className={styles.time}
              aria-label={fr.todos.startTimeLabel}
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
            />
            <input
              type="number"
              inputMode="numeric"
              min={1}
              className={styles.duration}
              placeholder={fr.todos.estimateLabel}
              aria-label={fr.todos.estimateLabel}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            />
          </>
        )}
        <Button type="submit" variant="primary">
          {fr.actions.add}
        </Button>
      </div>
      <ErrorList errors={errors} />
    </form>
  );
}
