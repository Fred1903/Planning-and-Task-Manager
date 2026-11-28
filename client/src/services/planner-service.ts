import {
  buildEventSlots,
  buildTodoInstances,
  isValidPlannerSettings,
  parsePlannerSettings,
  proposeSchedule,
  toTodoInput,
  weekRange,
  type PlannerSettings,
  type ScheduleProposal,
  type ScheduleSuggestion,
} from '@todoapp/shared';
import { SETTING_KEYS } from '../config/constants';
import { calendarEventRepository } from '../db/calendar-event-repository';
import { categoryRepository } from '../db/category-repository';
import { inDataTransaction } from '../db/database';
import { goalRepository } from '../db/goal-repository';
import { occurrenceRepository } from '../db/occurrence-repository';
import { settingRepository } from '../db/setting-repository';
import { todoRepository } from '../db/todo-repository';
import { todoService } from './todo-service';

async function applySuggestion(suggestion: ScheduleSuggestion): Promise<void> {
  const { source, day, start, minutes } = suggestion;
  if (source.kind === 'goal') {
    await todoService.create({
      title: suggestion.title,
      categoryId: suggestion.categoryId,
      priority: suggestion.priority,
      dueDate: null,
      scheduledDate: day,
      scheduledStart: start,
      estimatedMinutes: minutes,
      recurrence: null,
    });
    return;
  }
  const todo = await todoRepository.getById(source.todoId);
  if (todo === undefined || todo.deletedAt !== null) return;
  await todoService.update(todo.id, {
    ...toTodoInput(todo),
    scheduledDate: day,
    scheduledStart: start,
    estimatedMinutes: todo.estimatedMinutes ?? minutes,
  });
}

export const plannerService = {
  async getSettings(): Promise<PlannerSettings> {
    return parsePlannerSettings(await settingRepository.get(SETTING_KEYS.planner));
  },

  async saveSettings(settings: PlannerSettings): Promise<boolean> {
    if (!isValidPlannerSettings(settings)) return false;
    await settingRepository.set(SETTING_KEYS.planner, JSON.stringify(settings));
    return true;
  },

  /** Suggestions for the week containing `anchor`; nothing is written. */
  async propose(anchor: string, today: string, nowMinutes: number): Promise<ScheduleProposal> {
    const week = weekRange(anchor);
    const [todos, occurrences, goals, categories, events, settings] = await Promise.all([
      todoRepository.getAll(),
      occurrenceRepository.getAll(),
      goalRepository.getAll(),
      categoryRepository.getAll(),
      calendarEventRepository.getAll(),
      plannerService.getSettings(),
    ]);
    return proposeSchedule({
      week,
      today,
      nowMinutes,
      goals,
      instances: buildTodoInstances(todos, occurrences, week.start, week.end),
      todos,
      events: buildEventSlots(events, week),
      categories,
      settings,
    });
  },

  /** Applies only the suggestions the user kept: goal sessions become to-dos, due to-dos get planned. */
  apply(suggestions: readonly ScheduleSuggestion[]): Promise<void> {
    return inDataTransaction(async () => {
      for (const suggestion of suggestions) await applySuggestion(suggestion);
    });
  },
};
