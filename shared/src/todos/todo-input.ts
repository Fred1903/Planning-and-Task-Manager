import type { Todo, TodoInput } from '../types/todo';

/** The editable fields of a to-do (or of a to-do instance). */
export function toTodoInput(todo: Todo): TodoInput {
  return {
    title: todo.title,
    categoryId: todo.categoryId,
    priority: todo.priority,
    dueDate: todo.dueDate,
    scheduledDate: todo.scheduledDate,
    scheduledStart: todo.scheduledStart,
    estimatedMinutes: todo.estimatedMinutes,
    recurrence: todo.recurrence,
  };
}
