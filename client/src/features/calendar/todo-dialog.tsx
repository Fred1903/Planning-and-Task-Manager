import { useEffect, useRef, useState } from 'react';
import type { EditScope, TodoInstance } from '@todoapp/shared';
import { ScopeChoice } from '../../components/scope-choice';
import { fr } from '../../i18n/fr';
import { TodoEditor } from '../todos/todo-editor';
import styles from './todo-dialog.module.css';

/**
 * Modal editor opened from a calendar. For an occurrence of a recurring to-do,
 * first asks whether to edit this occurrence or this one and the following.
 */
export function TodoDialog({ instance, onClose }: { instance: TodoInstance; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [scope, setScope] = useState<EditScope | null>(instance.occurrenceDate === null ? 'following' : null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClose={onClose} aria-label={fr.day.editTitle}>
      <h2 className={styles.title}>{fr.day.editTitle}</h2>
      {scope === null ? (
        <ScopeChoice action="edit" onChoose={setScope} onCancel={onClose} />
      ) : (
        <TodoEditor instance={instance} scope={scope} onDone={onClose} />
      )}
    </dialog>
  );
}
