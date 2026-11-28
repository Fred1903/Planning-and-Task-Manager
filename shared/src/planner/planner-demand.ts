import { getCategoryPath } from '../categories/category-path';
import type { DateRange } from '../calendar/calendar-range';
import { TODO_PRIORITIES } from '../config/constants';
import { computeGoalProgress } from '../goals/goal-progress';
import type { Category } from '../types/category';
import type { Goal } from '../types/goal';
import type { PlannerSettings, SuggestionSource } from '../types/planner';
import type { Todo, TodoPriority } from '../types/todo';

/** Something the planner tries to place: one goal session, or one unplanned to-do. */
export interface DemandItem {
  key: string;
  title: string;
  categoryId: string | null;
  priority: TodoPriority;
  minutes: number;
  /** Last day it may be placed on. */
  deadline: string;
  source: SuggestionSource;
}

const nameOf = (categoryId: string, categories: readonly Category[]) => {
  const path = getCategoryPath(categoryId, categories);
  return path === null ? '' : (path.sub ?? path.root).name;
};

/** Sessions still missing to reach each weekly goal (planned to-dos already count). */
function goalSessions(goal: Goal, instances: readonly Todo[], week: DateRange, categories: readonly Category[], settings: PlannerSettings): DemandItem[] {
  const progress = computeGoalProgress(goal, instances, week, categories);
  const sessionLengths: number[] = [];
  if (goal.unit === 'time') {
    for (let remaining = goal.target - progress.planned; remaining > 0; remaining -= settings.sessionMinutes) {
      sessionLengths.push(Math.min(settings.sessionMinutes, remaining));
    }
  } else {
    for (let count = progress.planned; count < goal.target; count += 1) sessionLengths.push(settings.sessionMinutes);
  }
  return sessionLengths.map((minutes, index) => ({
    key: `goal:${goal.id}:${index}`,
    title: nameOf(goal.categoryId, categories),
    categoryId: goal.categoryId,
    priority: 'important',
    minutes,
    deadline: progress.countedUntil,
    source: { kind: 'goal', goalId: goal.id },
  }));
}

/** Unplanned to-dos due by the end of the week (overdue ones as soon as possible). */
function dueTodos(todos: readonly Todo[], week: DateRange, settings: PlannerSettings): DemandItem[] {
  return todos
    .filter(
      (todo) =>
        todo.deletedAt === null &&
        todo.completedAt === null &&
        todo.recurrence === null &&
        todo.scheduledDate === null &&
        todo.dueDate !== null &&
        todo.dueDate <= week.end,
    )
    .map((todo) => ({
      key: `todo:${todo.id}`,
      title: todo.title,
      categoryId: todo.categoryId,
      priority: todo.priority,
      minutes: todo.estimatedMinutes ?? settings.sessionMinutes,
      deadline: todo.dueDate !== null && todo.dueDate >= week.start ? todo.dueDate : week.end,
      source: { kind: 'todo', todoId: todo.id },
    }));
}

/** Everything to place this week, most urgent first. */
export function buildDemand(
  goals: readonly Goal[],
  instances: readonly Todo[],
  todos: readonly Todo[],
  week: DateRange,
  categories: readonly Category[],
  settings: PlannerSettings,
): DemandItem[] {
  const weeklyGoals = goals.filter((goal) => goal.deletedAt === null && goal.period === 'week');
  return [
    ...dueTodos(todos, week, settings),
    ...weeklyGoals.flatMap((goal) => goalSessions(goal, instances, week, categories, settings)),
  ].sort(
    (a, b) => a.deadline.localeCompare(b.deadline) || TODO_PRIORITIES.indexOf(a.priority) - TODO_PRIORITIES.indexOf(b.priority),
  );
}
