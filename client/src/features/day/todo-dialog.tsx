import { useEffect, useRef } from 'react';
import type { Todo } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { TodoEditor } from '../todos/todo-editor';
import styles from './todo-dialog.module.css';

/** Modal editor opened from a timeline block. Escape or Cancel closes it. */
export function TodoDialog({ todo, onClose }: { todo: Todo; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClose={onClose} aria-label={fr.day.editTitle}>
      <h2 className={styles.title}>{fr.day.editTitle}</h2>
      <TodoEditor todo={todo} onDone={onClose} />
    </dialog>
  );
}
