import type { GoalError, GoalPeriod, GoalUnit } from '@todoapp/shared';

const unitLabels: Record<GoalUnit, string> = {
  time: 'Heures',
  sessions: 'Séances',
};

const periodLabels: Record<GoalPeriod, string> = {
  week: 'Par semaine',
  month: 'Par mois',
};

const errors: Record<GoalError, string> = {
  categoryNotFound: 'Choisis une catégorie.',
  invalidTarget: 'L’objectif doit être un nombre positif (heures par pas de 0,5, séances entières).',
  invalidBeforeWeekday: 'L’échéance « avant tel jour » ne s’applique qu’aux objectifs hebdomadaires, du mardi au dimanche.',
  goalNotFound: 'Cet objectif n’existe plus.',
};

export const goals = {
  title: 'Objectifs',
  empty: 'Aucun objectif. Ajoute par exemple « Anglais : 3 h par semaine ».',
  newGoal: 'Nouvel objectif',
  categoryLabel: 'Catégorie',
  chooseCategory: 'Choisir…',
  unitLabel: 'Mesure',
  targetLabel: (unit: GoalUnit) => (unit === 'time' ? 'Heures' : 'Séances'),
  periodLabel: 'Période',
  beforeLabel: 'À faire avant (optionnel)',
  noDeadline: 'Pas d’échéance',
  before: (weekday: string) => `avant ${weekday}`,
  deleteQuestion: (label: string) => `Supprimer l’objectif « ${label} » ?`,
  weekTitle: 'Objectifs de la semaine',
  monthTitle: 'Objectifs du mois',
  noGoalsForPeriod: 'Aucun objectif pour cette période. Tu peux en définir dans Réglages.',
  progressLabel: (label: string) => `Progression : ${label}`,
  planned: (value: string) => `${value} prévu`,
  /** "3 h par semaine · avant jeudi" */
  describe: (amount: string, period: GoalPeriod, beforeWeekday: string | null) =>
    `${amount} ${period === 'week' ? 'par semaine' : 'par mois'}${beforeWeekday ? ` · avant ${beforeWeekday}` : ''}`,
  unitLabels,
  periodLabels,
  errors,
} as const;
