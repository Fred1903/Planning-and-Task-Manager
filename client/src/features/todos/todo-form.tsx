import { useState, type FormEvent } from 'react';
import { CATEGORY_FILTER_NONE, type TodoError, type TodoInput, type TodoResult } from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategorySelect } from '../../components/category-select';
import { PrioritySelect } from '../../components/priority-select';
import { fr } from '../../i18n/fr';
import { ErrorList } from './error-list';
import { RecurrenceFields } from './recurrence-fields';
import styles from './todo-form.module.css';

const emptyToNull = (value: string) => (value === '' ? null : value);

interface TodoFormProps {
  initial: TodoInput;
  /** False when editing a single occurrence: its repetition belongs to the series. */
  allowRecurrence: boolean;
  submitLabel: string;
  onSubmit: (input: TodoInput) => Promise<TodoResult>;
  onDone: () => void;
}

/** All fields of a to-do, for creating or editing one. */
export function TodoForm({ initial, allowRecurrence, submitLabel, onSubmit, onDone }: TodoFormProps) {
  const [title, setTitle] = useState(initial.title);
  const [categoryId, setCategoryId] = useState(initial.categoryId ?? CATEGORY_FILTER_NONE);
  const [priority, setPriority] = useState(initial.priority);
  const [dueDate, setDueDate] = useState(initial.dueDate ?? '');
  const [scheduledDate, setScheduledDate] = useState(initial.scheduledDate ?? '');
  const [scheduledStart, setScheduledStart] = useState(initial.scheduledStart ?? '');
  const [estimate, setEstimate] = useState(initial.estimatedMinutes?.toString() ?? '');
  const [recurrence, setRecurrence] = useState(initial.recurrence);
  const [errors, setErrors] = useState<TodoError[]>([]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      title,
      categoryId: categoryId === CATEGORY_FILTER_NONE ? null : categoryId,
      priority,
      dueDate: emptyToNull(dueDate),
      scheduledDate: emptyToNull(scheduledDate),
      scheduledStart: emptyToNull(scheduledStart),
      estimatedMinutes: estimate === '' ? null : Number(estimate),
      recurrence: scheduledDate === '' ? null : recurrence,
    };
    const result = await onSubmit(input);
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
        <PrioritySelect value={priority} onChange={setPriority} />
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
      {allowRecurrence && scheduledDate !== '' && (
        <div className={styles.wide}>
          <RecurrenceFields value={recurrence} onChange={setRecurrence} startDate={scheduledDate} />
        </div>
      )}
      <div className={styles.wide}>
        <ErrorList errors={errors} />
      </div>
      <div className={`${styles.wide} ${styles.actions}`}>
        <Button variant="ghost" onClick={onDone}>
          {fr.actions.cancel}
        </Button>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
