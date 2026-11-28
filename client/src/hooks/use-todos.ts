import { useLiveQuery } from 'dexie-react-hooks';
import type { Todo } from '@todoapp/shared';
import { todoService } from '../services/todo-service';

export function useTodos(): Todo[] | undefined {
  return useLiveQuery(() => todoService.listAll(), []);
}

export function useTodoActions() {
  return {
    createTodo: todoService.create,
    updateTodo: todoService.update,
    setTodoCompleted: todoService.setCompleted,
    unscheduleTodo: todoService.unschedule,
    rescheduleTodo: todoService.reschedule,
    removeTodo: todoService.remove,
  };
}
