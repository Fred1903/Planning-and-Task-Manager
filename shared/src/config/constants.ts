import type { DueBucket, TodoPriority } from '../types/todo';

export const CATEGORY_NAME_MAX_LENGTH = 40;

export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export const TODO_TITLE_MAX_LENGTH = 200;

export const TODO_ESTIMATE_MAX_MINUTES = 24 * 60;

/** Ordered from most to least important. */
export const TODO_PRIORITIES: readonly TodoPriority[] = ['mandatory', 'important', 'optional'];

/** Due dates within this many days after today fall in the 'soon' bucket. */
export const DUE_SOON_DAYS = 7;

export const DUE_BUCKETS: readonly DueBucket[] = ['overdue', 'today', 'soon', 'later', 'past', 'none'];

export const CATEGORY_FILTER_ALL = 'all';
export const CATEGORY_FILTER_NONE = 'none';

export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

/** Length of a timed to-do's slot when it has no estimated duration. */
export const DEFAULT_SLOT_MINUTES = 30;

export const RECURRENCE_MAX_INTERVAL = 99;

export const DAYS_PER_WEEK = 7;

/** Upper bounds of goal targets: every minute of the longest month, or 100 sessions. */
export const GOAL_MAX_TIME_MINUTES = 31 * MINUTES_PER_DAY;
export const GOAL_MAX_SESSIONS = 100;

export const PRAYER_NOTIFY_MAX_MINUTES = 120;
