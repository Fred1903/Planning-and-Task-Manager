import type { TodoPriority } from './todo';

/** User limits for schedule suggestions, stored as a synced setting. */
export interface PlannerSettings {
  /** Suggestions are placed between these times ("HH:mm"). */
  dayStart: string;
  dayEnd: string;
  /** Planned time per day not exceeded, leaving room for the unexpected. */
  maxMinutesPerDay: number;
  /** Goal time is split into sessions of at most this length. */
  sessionMinutes: number;
  /** Free time kept before and after each activity. */
  breakMinutes: number;
  /** Distinct categories per day not exceeded, to limit switching. */
  maxActivitiesPerDay: number;
}

export type SuggestionSource = { kind: 'goal'; goalId: string } | { kind: 'todo'; todoId: string };

export interface ScheduleSuggestion {
  /** Stable within one proposal (selection in the UI). */
  id: string;
  title: string;
  categoryId: string | null;
  priority: TodoPriority;
  day: string;
  start: string;
  minutes: number;
  source: SuggestionSource;
}

export interface UnplacedItem {
  title: string;
  minutes: number;
  /** Last day it could have been placed on. */
  deadline: string;
}

export interface ScheduleProposal {
  suggestions: ScheduleSuggestion[];
  unplaced: UnplacedItem[];
}
