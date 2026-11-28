import { useState } from 'react';
import type { EditScope, TodoInstance } from '@todoapp/shared';
import { Modal } from '../../components/modal';
import { ScopeChoice } from '../../components/scope-choice';
import { fr } from '../../i18n/fr';
import { TodoEditor } from '../todos/todo-editor';

/**
 * Modal editor opened from a calendar. For an occurrence of a recurring to-do,
 * first asks whether to edit this occurrence or this one and the following.
 */
export function TodoDialog({ instance, onClose }: { instance: TodoInstance; onClose: () => void }) {
  const [scope, setScope] = useState<EditScope | null>(instance.occurrenceDate === null ? 'following' : null);

  return (
    <Modal title={fr.day.editTitle} onClose={onClose}>
      {scope === null ? (
        <ScopeChoice action="edit" onChoose={setScope} onCancel={onClose} />
      ) : (
        <TodoEditor instance={instance} scope={scope} onDone={onClose} />
      )}
    </Modal>
  );
}
