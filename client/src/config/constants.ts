import type { TimelineRange, TodoPriority } from '@todoapp/shared';

export const DB_NAME = 'todoapp';

/** Light / dark, or follow the device. Stored under the historical 'theme' setting key. */
export const THEME_MODES = ['light', 'dark', 'auto'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];
export const DEFAULT_THEME_MODE: ThemeMode = 'auto';

/** Accent palettes, defined in styles/themes.css. */
export const PALETTES = ['lavande', 'sauge', 'ocean', 'ambre', 'rose'] as const;
export type PaletteId = (typeof PALETTES)[number];
export const DEFAULT_PALETTE: PaletteId = 'lavande';
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export const TABS = ['day', 'week', 'month', 'year', 'todos', 'settings'] as const;
export type TabId = (typeof TABS)[number];
export const DEFAULT_TAB: TabId = 'day';
/** Tabs in the navigation bar; settings open from the header. */
export const NAV_TABS: readonly TabId[] = ['day', 'week', 'month', 'year', 'todos'];
/** Tabs that show the floating "+" button. */
export const ADD_BUTTON_TABS: readonly TabId[] = ['day', 'week', 'month', 'todos'];
/** Entries of the "+" sheet, in display order. */
export const ADD_KINDS = ['task', 'event', 'class', 'recurring', 'goal'] as const;
export type AddKind = (typeof ADD_KINDS)[number];
/** Tabs whose page uses the wide content area (several columns on desktop). */
export const WIDE_TABS: readonly TabId[] = ['day', 'week', 'month', 'year'];

export const SETTING_KEYS = {
  theme: 'theme',
  palette: 'palette',
  profileName: 'profileName',
  prayers: 'prayers',
  planner: 'planner',
} as const;

export const META_KEYS = {
  categoriesSeeded: 'categoriesSeeded',
  /** Server sequence number already pulled. */
  syncCursor: 'syncCursor',
  /** Largest updatedAt already pushed: later local changes are pushed next time. */
  syncLastPushedAt: 'syncLastPushedAt',
  syncLastSuccessAt: 'syncLastSuccessAt',
  syncLastError: 'syncLastError',
  /** Empty = the server the app was opened from. */
  syncServerUrl: 'syncServerUrl',
  /** Login token given by the server; stays on this device, never synced. */
  authToken: 'authToken',
} as const;

export const SYNC_API_PATH = '/api/sync';
export const CALENDAR_API_PATH = '/api/calendar';
export const AUTH_API_PATH = '/api/auth';
export const SYNC_INTERVAL_MS = 30_000;
export const SYNC_REQUEST_TIMEOUT_MS = 15_000;
/** Same limit as the server's MAX_PUSH_RECORDS. */
export const SYNC_PUSH_BATCH_SIZE = 5000;

export const DEFAULT_CATEGORY_COLOR = '#7c6cf0';

export const DEFAULT_TODO_PRIORITY: TodoPriority = 'important';

export const CLOCK_REFRESH_INTERVAL_MS = 60_000;

export const DATE_LOCALE = 'fr-FR';

/** Hours shown on the day timeline; widened automatically when an activity falls outside. */
export const DEFAULT_TIMELINE_RANGE: TimelineRange = { startHour: 7, endHour: 22 };

/** Same value as the desktop breakpoint in CSS. */
export const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

/** To-dos listed in a month grid cell before "+N". */
export const MONTH_CELL_MAX_ITEMS = 3;

/** Drag and drop: dropped start times are rounded to this many minutes. */
export const DRAG_SNAP_MINUTES = 15;
/** Mouse: a drag starts after moving this far, so clicks still open the editor. */
export const DRAG_ACTIVATION_DISTANCE_PX = 5;
/** Touch: a drag starts after a long press, so scrolling still works. */
export const TOUCH_DRAG_DELAY_MS = 250;
export const TOUCH_DRAG_TOLERANCE_PX = 8;

/** Choices for the reminder before each prayer, in minutes. */
export const PRAYER_NOTIFY_OPTIONS: readonly number[] = [5, 10, 15, 30];

export const GEOLOCATION_TIMEOUT_MS = 15_000;

/** Blocks (to-dos, imported events) shorter than this are drawn at this height so they stay visible and clickable. */
export const BLOCK_MIN_DISPLAY_MINUTES = 15;

/** Blocks shorter than this show their time and title on a single line. */
export const SHORT_BLOCK_MINUTES = 45;

export const PROFILE_NAME_MAX_LENGTH = 40;

/** Past weeks shown in the review completion chart. */
export const REVIEW_CHART_WEEKS = 8;
/** Shortest free time shown between two items of the day list. */
export const FREE_GAP_MIN_MINUTES = 15;
/** Color proposed for a newly connected calendar (the user can change it). */
export const NEW_CALENDAR_COLOR = '#4a7fc1';
/**
 * Date given to first-launch example records. Older than any real change, so installing the app
 * on another device never overwrites what the user renamed or deleted (last-write-wins).
 */
export const SEED_RECORD_TIMESTAMP = '2000-01-01T00:00:00.000Z';
