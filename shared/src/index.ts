export type { SyncRecord } from './types/sync-record';
export type {
  Category,
  CategoryChanges,
  CategoryError,
  CategoryInput,
  CategoryNode,
  CategoryResult,
  CategoryValidationError,
} from './types/category';
export type { Setting } from './types/setting';
export type {
  EditScope,
  IsoWeekday,
  OccurrenceChanges,
  RecurrenceFrequency,
  RecurrenceRule,
  TodoInstance,
  TodoOccurrence,
} from './types/recurrence';
export type {
  DueBucket,
  Todo,
  TodoCategoryFilter,
  TodoError,
  TodoFilter,
  TodoGroup,
  TodoGroupBy,
  TodoGroupLabel,
  TodoInput,
  TodoPriority,
  TodoResult,
  TodoValidationError,
} from './types/todo';

export {
  CATEGORY_FILTER_ALL,
  CATEGORY_FILTER_NONE,
  CATEGORY_NAME_MAX_LENGTH,
  DAYS_PER_WEEK,
  DEFAULT_SLOT_MINUTES,
  GOAL_MAX_SESSIONS,
  GOAL_MAX_TIME_MINUTES,
  PRAYER_NOTIFY_MAX_MINUTES,
  RECURRENCE_MAX_INTERVAL,
  DUE_BUCKETS,
  HEX_COLOR_PATTERN,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  TODO_ESTIMATE_MAX_MINUTES,
  TODO_PRIORITIES,
  TODO_TITLE_MAX_LENGTH,
} from './config/constants';
export {
  compareDayTodos,
  getDayProgress,
  getNextTimedTodo,
  getOverdueTodos,
  getSlotMinutes,
  getTodosForDay,
  groupDayTodosByPriority,
  type DayProgress,
  type PriorityGroup,
} from './day/day-plan';
export { withFreeGaps, type AgendaEntry, type AgendaRow } from './day/free-gaps';
export type {
  Goal,
  GoalError,
  GoalInput,
  GoalPeriod,
  GoalProgress,
  GoalResult,
  GoalUnit,
  GoalValidationError,
} from './types/goal';
export type {
  ReviewCategoryLabel,
  ReviewGoal,
  ReviewInsight,
  ReviewRow,
  ReviewTotals,
  WeeklyReview,
  WeekReviewData,
} from './types/review';
export {
  CLIENT_COLLECTIONS,
  SYNC_COLLECTIONS,
  type ClientCollection,
  type PullResponse,
  type PushRequest,
  type PushResponse,
  type SyncCollection,
  type SyncEnvelope,
} from './types/sync';
export { isClientCollection, isNewerVersion, isSyncCollection, isSyncEnvelope } from './sync/sync-merge';
export type { CalendarEvent, CalendarEventSlot, CalendarSourceStatus, CalendarStatusResponse } from './types/calendar-event';
export { buildEventSlots } from './calendar/event-slots';
export {
  ASR_MADHABS,
  PRAYER_METHODS,
  PRAYER_NAMES,
  type AsrMadhab,
  type PrayerCompletion,
  type PrayerMethod,
  type PrayerName,
  type PrayerSettings,
  type PrayerTime,
} from './types/prayer';
export { computePrayerTimes } from './prayer/prayer-times';
export {
  countPrayersDone,
  DEFAULT_PRAYER_SETTINGS,
  isValidPrayerSettings,
  parsePrayerSettings,
  prayerCompletionId,
  PRAYERS_PER_DAY,
} from './prayer/prayer-settings';
export type {
  PlannerSettings,
  ScheduleProposal,
  ScheduleSuggestion,
  SuggestionSource,
  UnplacedItem,
} from './types/planner';
export { DEFAULT_PLANNER_SETTINGS, isValidPlannerSettings, parsePlannerSettings } from './planner/planner-settings';
export { proposeSchedule, type PlannerInput } from './planner/schedule-planner';
export { computeGoalProgress, toPercent } from './goals/goal-progress';
export { validateGoalInput } from './goals/goal-validation';
export { belongsToCategory, dayOf, plannedMinutesOf, realizedMinutesOf, sumTime, type TimeTotals } from './goals/time-accounting';
export { buildWeekReview } from './review/week-review';
export { buildReviewInsights } from './review/review-insights';
export { timeByMonth, type MonthTotals } from './review/month-totals';
export { snapDropStart, type DropTimeInput } from './day/drop-time';
export {
  assignLanes,
  getTimelineRange,
  layoutTimeline,
  type LaneItem,
  type TimelineBlock,
  type TimelineRange,
} from './day/timeline-layout';
export { isValidTime, minutesSinceMidnight, minutesToTime, timeToMinutes } from './dates/time-of-day';
export {
  addMonthsToLocalDate,
  eachDay,
  monthGridRange,
  monthRange,
  weekRange,
  yearRange,
  type DateRange,
} from './calendar/calendar-range';
export { plannedMinutesByRootCategory, type CategoryMinutes } from './calendar/category-minutes';
export { isValidRecurrenceRule, listOccurrenceDates, occursOn } from './recurrence/recurrence-rule';
export {
  buildTodoInstances,
  diffOccurrenceChanges,
  occurrenceId,
  toSeriesInstance,
} from './recurrence/todo-instances';
export { getCategoryColor, getCategoryPath, type CategoryPath } from './categories/category-path';
export { buildCategoryTree, collectCategoryAndChildIds } from './categories/category-tree';
export { validateCategoryInput } from './categories/category-validation';
export { addDaysToLocalDate, isValidLocalDate, parseLocalDate, toLocalDate } from './dates/local-date';
export { filterTodos, groupTodos } from './todos/todo-grouping';
export { compareTodos, getDueBucket, isTodoOverdue } from './todos/todo-status';
export { toTodoInput } from './todos/todo-input';
export { validateTodoInput } from './todos/todo-validation';
