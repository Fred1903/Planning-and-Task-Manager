import { useState } from 'react';
import { ADD_KINDS, type AddKind } from '../../config/constants';
import { Button } from '../../components/button';
import { Icon, type IconName } from '../../components/icon';
import { Modal } from '../../components/modal';
import { useToday } from '../../hooks/use-clock';
import { useGoalActions } from '../../hooks/use-goals';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { todoPreset } from '../../services/todo-presets';
import { GoalForm } from '../goals/goal-form';
import { TodoForm } from '../todos/todo-form';
import styles from './add-sheet.module.css';

const KIND_ICONS: Record<AddKind, IconName> = {
  task: 'check',
  event: 'clock',
  class: 'book',
  recurring: 'repeat',
  goal: 'target',
};

interface AddSheetProps {
  /** Day the new item is planned on; null = unplanned (to-do list). */
  date: string | null;
  onClose: () => void;
}

/** The "+" sheet: pick what to add, then fill a form pre-set for that kind. */
export function AddSheet({ date, onClose }: AddSheetProps) {
  const [kind, setKind] = useState<AddKind | null>(null);
  const today = useToday();
  const { createTodo } = useTodoActions();
  const { createGoal } = useGoalActions();

  return (
    <Modal title={kind === null ? fr.add.title : fr.add.kindLabels[kind]} onClose={onClose}>
      {kind === null && (
        <div className={styles.menu}>
          {ADD_KINDS.map((option) => (
            <button key={option} type="button" className={styles.option} onClick={() => setKind(option)}>
              <span className={styles.icon}>
                <Icon name={KIND_ICONS[option]} />
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{fr.add.kindLabels[option]}</span>
                <span className={styles.hint}>{fr.add.kindHints[option]}</span>
              </span>
            </button>
          ))}
          <Button variant="ghost" onClick={onClose}>
            {fr.actions.cancel}
          </Button>
        </div>
      )}
      {kind === 'goal' && <GoalForm initial={null} submitLabel={fr.actions.add} onSubmit={createGoal} onDone={onClose} />}
      {kind !== null && kind !== 'goal' && (
        <TodoForm
          initial={todoPreset(kind, date, today)}
          allowRecurrence
          submitLabel={fr.actions.add}
          onSubmit={createTodo}
          onDone={onClose}
        />
      )}
    </Modal>
  );
}
