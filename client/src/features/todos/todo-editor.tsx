import { useState, type FormEvent } from 'react';
import { CATEGORY_FILTER_NONE, type EditScope, type TodoError, type TodoInstance } from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategorySelect } from '../../components/category-select';
import { PrioritySelect } from '../../components/priority-select';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { ErrorList } from './error-list';
import { RecurrenceFields } from './recurrence-fields';
import styles from './todo-editor.module.css';

const emptyToNull = (value: string) => (value === '' ? null : value);

interface TodoEditorProps {
  instance: TodoInstance;
  /** For an occurrence of a recurring to-do: what the edit applies to. */
  scope: EditScope;
  onDone: () => void;
}

export function TodoEditor({ instance, scope, onDone }: TodoEditorProps) {
  const { updateInstance } = useTodoActions();
  const [title, setTitle] = useState(instance.title);
  const [categoryId, setCategoryId] = useState(instance.categoryId ?? CATEGORY_FILTER_NONE);
  const [priority, setPriority] = useState(instance.priority);
  const [dueDate, setDueDate] = useState(instance.dueDate ?? '');
  const [scheduledDate, setScheduledDate] = useState(instance.scheduledDate ?? '');
  const [scheduledStart, setScheduledStart] = useState(instance.scheduledStart ?? '');
  const [estimate, setEstimate] = useState(instance.estimatedMinutes?.toString() ?? '');
  const [recurrence, setRecurrence] = useState(instance.recurrence);
  const [errors, setErrors] = useState<TodoError[]>([]);
  const editsSingleOccurrence = instance.occurrenceDate !== null && scope === 'this';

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
    const result = await updateInstance(instance, input, scope);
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
      {!editsSingleOccurrence && scheduledDate !== '' && (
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
          {fr.actions.save}
        </Button>
      </div>
    </form>
  );
}
