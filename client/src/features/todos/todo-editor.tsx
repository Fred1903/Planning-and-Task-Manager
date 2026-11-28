import { useState, type FormEvent } from 'react';
import {
  CATEGORY_FILTER_NONE,
  TODO_PRIORITIES,
  type Todo,
  type TodoError,
  type TodoPriority,
} from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategorySelect } from '../../components/category-select';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { ErrorList } from './error-list';
import styles from './todo-editor.module.css';

const emptyToNull = (value: string) => (value === '' ? null : value);

function isPriority(value: string): value is TodoPriority {
  return TODO_PRIORITIES.some((priority) => priority === value);
}

export function TodoEditor({ todo, onDone }: { todo: Todo; onDone: () => void }) {
  const { updateTodo } = useTodoActions();
  const [title, setTitle] = useState(todo.title);
  const [categoryId, setCategoryId] = useState(todo.categoryId ?? CATEGORY_FILTER_NONE);
  const [priority, setPriority] = useState(todo.priority);
  const [dueDate, setDueDate] = useState(todo.dueDate ?? '');
  const [scheduledDate, setScheduledDate] = useState(todo.scheduledDate ?? '');
  const [scheduledStart, setScheduledStart] = useState(todo.scheduledStart ?? '');
  const [estimate, setEstimate] = useState(todo.estimatedMinutes?.toString() ?? '');
  const [errors, setErrors] = useState<TodoError[]>([]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await updateTodo(todo.id, {
      title,
      categoryId: categoryId === CATEGORY_FILTER_NONE ? null : categoryId,
      priority,
      dueDate: emptyToNull(dueDate),
      scheduledDate: emptyToNull(scheduledDate),
      scheduledStart: emptyToNull(scheduledStart),
      estimatedMinutes: estimate === '' ? null : Number(estimate),
    });
    if (result.ok) {
      onDone();
    } else {
      setErrors(result.errors);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.wide}>
        <span>{fr.todos.titleLabel}</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} autoFocus />
      </label>
      <label>
        <span>{fr.todos.categoryLabel}</span>
        <CategorySelect
          value={categoryId}
          onChange={setCategoryId}
          leadingOptions={[{ value: CATEGORY_FILTER_NONE, label: fr.categories.none }]}
        />
      </label>
      <label>
        <span>{fr.todos.priorityLabel}</span>
        <select
          value={priority}
          onChange={(event) => isPriority(event.target.value) && setPriority(event.target.value)}
        >
          {TODO_PRIORITIES.map((option) => (
            <option key={option} value={option}>
              {fr.todos.priorityLabels[option]}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>{fr.todos.dueDateLabel}</span>
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
      </label>
      <label>
        <span>{fr.todos.scheduledDateLabel}</span>
        <input type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} />
      </label>
      <label>
        <span>{fr.todos.startTimeLabel}</span>
        <input type="time" value={scheduledStart} onChange={(event) => setScheduledStart(event.target.value)} />
      </label>
      <label>
        <span>{fr.todos.estimateLabel}</span>
        <input type="number" inputMode="numeric" min={1} value={estimate} onChange={(event) => setEstimate(event.target.value)} />
      </label>
      <div className={styles.wide}>
        <ErrorList errors={errors} />
      </div>
      <div className={`${styles.wide} ${styles.actions}`}>
        <Button variant="ghost" onClick={onDone}>
          {fr.actions.cancel}
        </Button>
        <Button type="submit" variant="primary">
          {fr.actions.save}
        </Button>
      </div>
    </form>
  );
}
