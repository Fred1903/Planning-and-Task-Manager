import { TODO_PRIORITIES, type TodoPriority } from '@todoapp/shared';
import { fr } from '../i18n/fr';

function isPriority(value: string): value is TodoPriority {
  return TODO_PRIORITIES.some((priority) => priority === value);
}

export function PrioritySelect({ value, onChange }: { value: TodoPriority; onChange: (priority: TodoPriority) => void }) {
  return (
    <select value={value} onChange={(event) => isPriority(event.target.value) && onChange(event.target.value)}>
      {TODO_PRIORITIES.map((option) => (
        <option key={option} value={option}>
          {fr.todos.priorityLabels[option]}
        </option>
      ))}
    </select>
  );
}
