import type { GoalPeriod, GoalUnit, IsoWeekday, TodoPriority } from '@todoapp/shared';

/** Demo data, all relative to the current week, so it always looks "live". */

export type DemoCategoryKey = 'cours' | 'anglais' | 'maths' | 'sport' | 'travail' | 'libre';

export interface DemoCategorySpec {
  key: DemoCategoryKey;
  name: string;
  color: string;
  icon: string | null;
  parent: DemoCategoryKey | null;
}

export const DEMO_CATEGORIES: readonly DemoCategorySpec[] = [
  { key: 'cours', name: 'Cours', color: '#7c6cf0', icon: '📚', parent: null },
  { key: 'anglais', name: 'Anglais', color: '#7c6cf0', icon: null, parent: 'cours' },
  { key: 'maths', name: 'Maths', color: '#5b8def', icon: null, parent: 'cours' },
  { key: 'travail', name: 'Travail', color: '#e0894a', icon: '💼', parent: null },
  { key: 'sport', name: 'Sport', color: '#3fb28f', icon: '🏃', parent: null },
  { key: 'libre', name: 'Temps libre', color: '#d9a62e', icon: '🌿', parent: null },
];

/** [day of week (0 = Monday), start, minutes, title, category, priority] */
export type TimedSpec = [number, string | null, number | null, string, DemoCategoryKey | null, TodoPriority];

export const CURRENT_WEEK_TODOS: readonly TimedSpec[] = [
  [0, '10:00', 60, 'Réunion d’équipe', 'travail', 'mandatory'],
  [0, '14:00', 60, 'Devoir de maths – exercices 4 à 7', 'maths', 'important'],
  [1, '11:00', 90, 'Préparer l’exposé', 'travail', 'important'],
  [2, '14:00', 120, 'Révisions de maths', 'maths', 'important'],
  [3, '10:00', 60, 'Point avec le tuteur', 'travail', 'mandatory'],
  [4, '15:00', 60, 'Écrire le rapport', 'travail', 'important'],
  [5, '10:00', 120, 'Marché et cuisine de la semaine', 'libre', 'optional'],
  [6, '16:00', 90, 'Cinéma avec des amis', 'libre', 'optional'],
];

/** Planned on the current day, whatever it is. */
/** [start, minutes, title, category, priority] */
export type TodaySpec = [string | null, number | null, string, DemoCategoryKey | null, TodoPriority];

export const TODAY_TODOS: readonly TodaySpec[] = [
  ['11:00', 60, 'Réunion projet', 'travail', 'mandatory'],
  ['16:30', 45, 'Relire les notes d’anglais', 'anglais', 'important'],
  [null, 15, 'Appeler la banque', null, 'important'],
  [null, null, 'Arroser les plantes', 'libre', 'optional'],
];

export interface RecurringSpec {
  title: string;
  category: DemoCategoryKey;
  priority: TodoPriority;
  start: string;
  minutes: number;
  /** Empty = every day. */
  weekdays: IsoWeekday[];
}

export const RECURRING_TODOS: readonly RecurringSpec[] = [
  { title: 'Cours d’anglais', category: 'anglais', priority: 'mandatory', start: '09:00', minutes: 90, weekdays: [2, 4] },
  { title: 'Cours de maths', category: 'maths', priority: 'mandatory', start: '09:00', minutes: 120, weekdays: [1, 3] },
  { title: 'Course à pied', category: 'sport', priority: 'important', start: '18:30', minutes: 45, weekdays: [1, 3, 6] },
  { title: 'Lecture du soir', category: 'libre', priority: 'optional', start: '21:30', minutes: 30, weekdays: [] },
];

/** [title, category, priority, due in n days (null = no due date), estimate] */
export const UNPLANNED_TODOS: ReadonlyArray<[string, DemoCategoryKey | null, TodoPriority, number | null, number | null]> = [
  ['Acheter un cadeau pour maman', 'libre', 'important', 5, null],
  ['Renouveler la carte de transport', null, 'important', 2, 15],
  ['Réviser le vocabulaire', 'anglais', 'important', null, 30],
  ['Ranger le bureau', null, 'optional', null, 45],
];

export const OVERDUE_TITLE = 'Rendre le livre à la bibliothèque';

export const DEMO_GOALS: ReadonlyArray<[DemoCategoryKey, GoalUnit, number, GoalPeriod]> = [
  ['sport', 'sessions', 3, 'week'],
  ['anglais', 'time', 240, 'week'],
  ['maths', 'time', 180, 'week'],
  ['sport', 'sessions', 12, 'month'],
];

/** One typical week, repeated over the past weeks with a varying completion rate. */
export const PAST_WEEK_TODOS: readonly TimedSpec[] = [
  [0, '09:00', 90, 'Cours d’anglais', 'anglais', 'mandatory'],
  [2, '09:00', 90, 'Cours d’anglais', 'anglais', 'mandatory'],
  [1, '09:00', 120, 'Cours de maths', 'maths', 'mandatory'],
  [3, '09:00', 120, 'Cours de maths', 'maths', 'mandatory'],
  [0, '18:30', 45, 'Course à pied', 'sport', 'important'],
  [3, '18:30', 45, 'Course à pied', 'sport', 'important'],
  [5, '10:00', 60, 'Course à pied', 'sport', 'important'],
  [1, '14:00', 120, 'Avancer le projet', 'travail', 'important'],
  [4, '14:00', 90, 'Rapport de la semaine', 'travail', 'mandatory'],
  [2, '16:00', 60, 'Devoir de maths', 'maths', 'important'],
  [6, '15:00', 90, 'Sortie', 'libre', 'optional'],
];

/** Share of to-dos done each past week, most recent first. */
export const PAST_WEEK_RATES = [0.9, 0.75, 0.8, 0.6, 0.85, 0.7, 0.65, 0.8, 0.55, 0.7];
