import { useState, type FormEvent } from 'react';
import { realizedMinutesOf, type TodoInstance } from '@todoapp/shared';
import { Button } from '../../components/button';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
import styles from './actual-time.module.css';

/**
 * Time spent on a done to-do: shows the planned duration by default; a click lets the
 * user correct it, since only real time should count in goals and reviews.
 */
export function ActualTime({ instance }: { instance: TodoInstance }) {
  const { setInstanceActualMinutes } = useTodoActions();
  const [isEditing, setIsEditing] = useState(false);
  const realized = realizedMinutesOf(instance);
  const [value, setValue] = useState(realized > 0 ? String(realized) : '');

  async function save(minutes: number | null) {
    const result = await setInstanceActualMinutes(instance, minutes);
    if (result.ok) setIsEditing(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save(value === '' ? null : Number(value));
  }

  if (!isEditing) {
    return (
      <button type="button" className={styles.chip} onClick={() => setIsEditing(true)}>
        {realized > 0 ? fr.todos.actualTime(formatDuration(realized)) : fr.todos.addActualTime}
      </button>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        aria-label={fr.todos.actualTimeLabel}
        placeholder={fr.todos.actualTimeLabel}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoFocus
      />
      <Button type="submit" variant="primary">
        {fr.actions.save}
      </Button>
      {instance.actualMinutes !== null && (
        <Button variant="ghost" onClick={() => void save(null)}>
          {fr.todos.asPlanned}
        </Button>
      )}
      <Button variant="ghost" onClick={() => setIsEditing(false)}>
        {fr.actions.cancel}
      </Button>
    </form>
  );
}
