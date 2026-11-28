import { useState } from 'react';
import { getCategoryColor, type Category, type EditScope, type TodoInstance } from '@todoapp/shared';
import { Confirmation } from '../../components/confirmation';
import { Menu, type MenuAction } from '../../components/menu';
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
  /** Inside a single-day view: show the start time instead of the planned day. */
  inDayView?: boolean;
  /** In the day timeline: the start time is shown beside the card. */
  hideTime?: boolean;
}

export function TodoItem({ instance, categories, today, inDayView = false, hideTime = false }: TodoItemProps) {
  const [mode, setMode] = useState<ItemMode>({ kind: 'view' });
  const { setInstanceCompleted, unscheduleTodo, removeInstance } = useTodoActions();
  const isOccurrence = instance.occurrenceDate !== null;
  const isSeries = instance.recurrence !== null && !isOccurrence;
  const isDone = instance.completedAt !== null;
  const backToView = () => setMode({ kind: 'view' });
  const actions: MenuAction[] = [
    {
      label: fr.actions.edit,
      onClick: () => setMode(isOccurrence ? { kind: 'chooseEditScope' } : { kind: 'edit', scope: 'following' }),
    },
    ...(instance.scheduledDate !== null && instance.recurrence === null
      ? [{ label: fr.todos.unschedule, onClick: () => void unscheduleTodo(instance.id) }]
      : []),
    {
      label: fr.actions.delete,
      danger: true,
      onClick: () => setMode(isOccurrence ? { kind: 'chooseDeleteScope' } : { kind: 'confirmDelete' }),
    },
  ];

  if (mode.kind === 'edit') {
    return (
      <div className={styles.item}>
        <TodoEditor instance={instance} scope={mode.scope} onDone={backToView} />
      </div>
    );
  }

  return (
    <div className={styles.item} data-done={isDone} style={{ '--category-color': getCategoryColor(instance.categoryId, categories) }}>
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
          <TodoMeta todo={instance} categories={categories} today={today} timeOnly={inDayView} hideTime={hideTime} />
          {isDone && <ActualTime instance={instance} />}
        </div>
        {mode.kind === 'view' && <Menu label={fr.todos.actionsFor(instance.title)} actions={actions} />}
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
    </div>
  );
}
