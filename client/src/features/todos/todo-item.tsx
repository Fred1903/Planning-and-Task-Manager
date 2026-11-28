import { useState } from 'react';
import type { Category, Todo } from '@todoapp/shared';
import { Button } from '../../components/button';
import { Confirmation } from '../../components/confirmation';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { TodoEditor } from './todo-editor';
import { TodoMeta } from './todo-meta';
import styles from './todo-item.module.css';

type ItemMode = 'view' | 'edit' | 'confirmDelete';

interface TodoItemProps {
  todo: Todo;
  categories: readonly Category[];
  today: string;
  /** Context-specific action shown first, e.g. "move to today". */
  extraAction?: { label: string; onClick: () => void };
  /** Inside a single-day view: show the start time instead of the planned day. */
  inDayView?: boolean;
}

export function TodoItem({ todo, categories, today, extraAction, inDayView = false }: TodoItemProps) {
  const [mode, setMode] = useState<ItemMode>('view');
  const { setTodoCompleted, unscheduleTodo, removeTodo } = useTodoActions();
  const isDone = todo.completedAt !== null;
  const backToView = () => setMode('view');

  if (mode === 'edit') {
    return (
      <div className={styles.item}>
        <TodoEditor todo={todo} onDone={backToView} />
      </div>
    );
  }

  return (
    <div className={styles.item} data-priority={todo.priority} data-done={isDone}>
      <div className={styles.main}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={isDone}
          aria-label={isDone ? fr.todos.markOpen(todo.title) : fr.todos.markDone(todo.title)}
          onChange={(event) => void setTodoCompleted(todo.id, event.target.checked)}
        />
        <div className={styles.content}>
          <span className={styles.title}>{todo.title}</span>
          <TodoMeta todo={todo} categories={categories} today={today} timeOnly={inDayView} />
        </div>
      </div>
      {mode === 'confirmDelete' ? (
        <Confirmation
          message={fr.todos.deleteQuestion(todo.title)}
          actions={[{ label: fr.actions.confirmDelete, onClick: () => void removeTodo(todo.id) }]}
          onCancel={backToView}
        />
      ) : (
        <div className={styles.actions}>
          {extraAction && (
            <Button variant="secondary" onClick={extraAction.onClick}>
              {extraAction.label}
            </Button>
          )}
          {todo.scheduledDate !== null && (
            <Button variant="ghost" onClick={() => void unscheduleTodo(todo.id)}>
              {fr.todos.unschedule}
            </Button>
          )}
          <Button variant="ghost" onClick={() => setMode('edit')}>
            {fr.actions.edit}
          </Button>
          <Button variant="ghost" onClick={() => setMode('confirmDelete')}>
            {fr.actions.delete}
          </Button>
        </div>
      )}
    </div>
  );
}
