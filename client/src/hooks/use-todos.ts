import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { buildTodoInstances, type DateRange, type Todo, type TodoInstance } from '@todoapp/shared';
import { occurrenceRepository } from '../db/occurrence-repository';
import { instanceService } from '../services/instance-service';
import { todoService } from '../services/todo-service';

export function useTodos(): Todo[] | undefined {
  return useLiveQuery(() => todoService.listAll(), []);
}

/** To-dos shown on the days of the range, recurring ones expanded into occurrences. */
export function useTodoInstances(range: DateRange): TodoInstance[] | undefined {
  const todos = useTodos();
  const occurrences = useLiveQuery(() => occurrenceRepository.getAll(), []);
  return useMemo(
    () =>
      todos === undefined || occurrences === undefined
        ? undefined
        : buildTodoInstances(todos, occurrences, range.start, range.end),
    [todos, occurrences, range.start, range.end],
  );
}

export function useTodoActions() {
  return {
    createTodo: todoService.create,
    unscheduleTodo: todoService.unschedule,
    scheduleTodo: todoService.schedule,
    setInstanceCompleted: instanceService.setCompleted,
    setInstanceActualMinutes: instanceService.setActualMinutes,
    updateInstance: instanceService.update,
    removeInstance: instanceService.remove,
    moveInstance: instanceService.move,
  };
}
