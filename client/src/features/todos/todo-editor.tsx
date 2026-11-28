import { toTodoInput, type EditScope, type TodoInstance } from '@todoapp/shared';
import { useTodoActions } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { TodoForm } from './todo-form';

interface TodoEditorProps {
  instance: TodoInstance;
  /** For an occurrence of a recurring to-do: what the edit applies to. */
  scope: EditScope;
  onDone: () => void;
}

/** Edits an existing to-do, a whole series, or one occurrence. */
export function TodoEditor({ instance, scope, onDone }: TodoEditorProps) {
  const { updateInstance } = useTodoActions();
  return (
    <TodoForm
      initial={toTodoInput(instance)}
      allowRecurrence={instance.occurrenceDate === null || scope === 'following'}
      submitLabel={fr.actions.save}
      onSubmit={(input) => updateInstance(instance, input, scope)}
      onDone={onDone}
    />
  );
}
