import {
  diffOccurrenceChanges,
  occurrenceId,
  toTodoInput,
  validateTodoInput,
  type EditScope,
  type TodoInput,
  type TodoInstance,
  type TodoOccurrence,
  type TodoResult,
} from '@todoapp/shared';
import { categoryRepository } from '../db/category-repository';
import { inDataTransaction } from '../db/database';
import { occurrenceRepository } from '../db/occurrence-repository';
import { newSyncFields, nowIso } from './record-factory';
import { isValidActualMinutes, todoService } from './todo-service';

async function upsertOccurrence(
  todoId: string,
  occurrenceDate: string,
  change: (occurrence: TodoOccurrence) => TodoOccurrence,
): Promise<TodoResult> {
  const id = occurrenceId(todoId, occurrenceDate);
  const base: TodoOccurrence = (await occurrenceRepository.getById(id)) ?? {
    ...newSyncFields(id),
    todoId,
    occurrenceDate,
    completedAt: null,
    actualMinutes: null,
    cancelled: false,
    changes: {},
  };
  await occurrenceRepository.save({ ...change(base), deletedAt: null, updatedAt: nowIso() });
  return { ok: true };
}

/** Applies an edit to a single occurrence, storing only what differs from its series. */
async function updateOccurrence(instance: TodoInstance, occurrenceDate: string, input: TodoInput): Promise<TodoResult> {
  const oneOccurrence = { ...input, recurrence: null };
  const errors = validateTodoInput(oneOccurrence, await categoryRepository.getAll());
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  const series = await todoService.getById(instance.id);
  if (series === undefined || series.deletedAt !== null) {
    return { ok: false, errors: ['todoNotFound'] };
  }
  const changes = diffOccurrenceChanges(series, occurrenceDate, { ...oneOccurrence, title: input.title.trim() });
  return upsertOccurrence(instance.id, occurrenceDate, (occurrence) => ({ ...occurrence, changes }));
}

const isFirstOccurrence = (instance: TodoInstance, series: { scheduledDate: string | null }) =>
  instance.occurrenceDate === series.scheduledDate;

/**
 * Operations on to-dos as shown in calendars and lists. For an occurrence of a recurring
 * to-do, `scope` says whether only this occurrence or this one and the following change.
 * An instance without occurrenceDate is a one-off to-do or a whole series.
 */
export const instanceService = {
  setCompleted(instance: TodoInstance, completed: boolean): Promise<TodoResult> {
    if (instance.occurrenceDate === null) {
      return todoService.setCompleted(instance.id, completed);
    }
    return upsertOccurrence(instance.id, instance.occurrenceDate, (occurrence) => ({
      ...occurrence,
      completedAt: completed ? nowIso() : null,
      actualMinutes: completed ? occurrence.actualMinutes : null,
    }));
  },

  /** Time actually spent on a done to-do or occurrence. null = as planned. */
  setActualMinutes(instance: TodoInstance, actualMinutes: number | null): Promise<TodoResult> {
    if (instance.occurrenceDate === null) {
      return todoService.setActualMinutes(instance.id, actualMinutes);
    }
    if (!isValidActualMinutes(actualMinutes)) {
      return Promise.resolve({ ok: false, errors: ['invalidEstimate'] });
    }
    return upsertOccurrence(instance.id, instance.occurrenceDate, (occurrence) => ({ ...occurrence, actualMinutes }));
  },

  update(instance: TodoInstance, input: TodoInput, scope: EditScope): Promise<TodoResult> {
    const { occurrenceDate } = instance;
    if (occurrenceDate === null) {
      return todoService.update(instance.id, input);
    }
    return inDataTransaction(async () => {
      if (scope === 'this') {
        return updateOccurrence(instance, occurrenceDate, input);
      }
      const series = await todoService.getById(instance.id);
      if (series === undefined || isFirstOccurrence(instance, series)) {
        return todoService.update(instance.id, input);
      }
      const created = await todoService.create(input);
      return created.ok ? todoService.endSeriesBefore(instance.id, occurrenceDate) : created;
    });
  },

  remove(instance: TodoInstance, scope: EditScope): Promise<TodoResult> {
    const { occurrenceDate } = instance;
    if (occurrenceDate === null) {
      return todoService.remove(instance.id);
    }
    return inDataTransaction(async () => {
      if (scope === 'this') {
        return upsertOccurrence(instance.id, occurrenceDate, (occurrence) => ({ ...occurrence, cancelled: true }));
      }
      const series = await todoService.getById(instance.id);
      return series === undefined || isFirstOccurrence(instance, series)
        ? todoService.remove(instance.id)
        : todoService.endSeriesBefore(instance.id, occurrenceDate);
    });
  },

  /** Moves to another day and/or time. Only this occurrence moves for recurring to-dos. */
  move(instance: TodoInstance, day: string, start?: string | null): Promise<TodoResult> {
    const scheduledStart = start === undefined ? instance.scheduledStart : start;
    if (instance.occurrenceDate === null) {
      return todoService.schedule(instance.id, day, scheduledStart);
    }
    return instanceService.update(instance, { ...toTodoInput(instance), scheduledDate: day, scheduledStart }, 'this');
  },
};
