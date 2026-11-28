import { useState } from 'react';
import type { Category, EditScope, TodoInstance } from '@todoapp/shared';
import { Button } from '../../components/button';
import { Confirmation } from '../../components/confirmation';
import { ScopeChoice } from '../../components/scope-choice';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { ActualTime } from './actual-time';
import { TodoEditor } from './todo-editor';
import { TodoMeta } from './todo-meta';
import styles from './todo-item.module.css';

type ItemMode =
  | { kind: 'view' }
  | { kind: 'chooseEditScope' }
  | { kind: 'edit'; scope: EditScope }
  | { kind: 'chooseDeleteScope' }
  | { kind: 'confirmDelete' };

interface TodoItemProps {
  instance: TodoInstance;
  categories: readonly Category[];
  today: string;
  /** Context-specific action shown first, e.g. "move to today". */
  extraAction?: { label: string; onClick: () => void };
  /** Inside a single-day view: show the start time instead of the planned day. */
  inDayView?: boolean;
}

export function TodoItem({ instance, categories, today, extraAction, inDayView = false }: TodoItemProps) {
  const [mode, setMode] = useState<ItemMode>({ kind: 'view' });
  const { setInstanceCompleted, unscheduleTodo, removeInstance } = useTodoActions();
  const isOccurrence = instance.occurrenceDate !== null;
  const isSeries = instance.recurrence !== null && !isOccurrence;
  const isDone = instance.completedAt !== null;
  const backToView = () => setMode({ kind: 'view' });

  if (mode.kind === 'edit') {
    return (
      <div className={styles.item}>
        <TodoEditor instance={instance} scope={mode.scope} onDone={backToView} />
      </div>
    );
  }

  return (
    <div className={styles.item} data-priority={instance.priority} data-done={isDone}>
      <div className={styles.main}>
        {!isSeries && (
          <input
            type="checkbox"
            className={styles.checkbox}
            checked={isDone}
            aria-label={isDone ? fr.todos.markOpen(instance.title) : fr.todos.markDone(instance.title)}
            onChange={(event) => void setInstanceCompleted(instance, event.target.checked)}
          />
        )}
        <div className={styles.content}>
          <span className={styles.title}>{instance.title}</span>
          <TodoMeta todo={instance} categories={categories} today={today} timeOnly={inDayView} />
          {isDone && <ActualTime instance={instance} />}
        </div>
      </div>
      {mode.kind === 'chooseEditScope' && (
        <ScopeChoice action="edit" onChoose={(scope) => setMode({ kind: 'edit', scope })} onCancel={backToView} />
      )}
      {mode.kind === 'chooseDeleteScope' && (
        <ScopeChoice action="delete" onChoose={(scope) => void removeInstance(instance, scope)} onCancel={backToView} />
      )}
      {mode.kind === 'confirmDelete' && (
        <Confirmation
          message={isSeries ? fr.recurrence.deleteSeriesQuestion(instance.title) : fr.todos.deleteQuestion(instance.title)}
          actions={[{ label: fr.actions.confirmDelete, onClick: () => void removeInstance(instance, 'following') }]}
          onCancel={backToView}
        />
      )}
      {mode.kind === 'view' && (
        <div className={styles.actions}>
          {extraAction && (
            <Button variant="secondary" onClick={extraAction.onClick}>
              {extraAction.label}
            </Button>
          )}
          {instance.scheduledDate !== null && instance.recurrence === null && (
            <Button variant="ghost" onClick={() => void unscheduleTodo(instance.id)}>
              {fr.todos.unschedule}
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={() => setMode(isOccurrence ? { kind: 'chooseEditScope' } : { kind: 'edit', scope: 'following' })}
          >
            {fr.actions.edit}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setMode(isOccurrence ? { kind: 'chooseDeleteScope' } : { kind: 'confirmDelete' })}
          >
            {fr.actions.delete}
          </Button>
        </div>
      )}
    </div>
  );
}
