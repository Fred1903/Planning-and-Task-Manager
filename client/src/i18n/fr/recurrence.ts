import { parseLocalDate, type RecurrenceFrequency, type RecurrenceRule } from '@todoapp/shared';
import { getDate, getISODay } from 'date-fns';
import { formatShortDate, weekdayName } from '../format';

const frequencyLabels: Record<RecurrenceFrequency | 'none', string> = {
  none: 'Ne se répète pas',
  daily: 'Tous les jours',
  weekly: 'Chaque semaine',
  monthly: 'Chaque mois',
};

const unitLabels: Record<RecurrenceFrequency, string> = {
  daily: 'jour(s)',
  weekly: 'semaine(s)',
  monthly: 'mois',
};

function describeFrequency(rule: RecurrenceRule, startDate: string): string {
  const start = parseLocalDate(startDate);
  switch (rule.frequency) {
    case 'daily':
      return rule.interval === 1 ? 'Tous les jours' : `Tous les ${rule.interval} jours`;
    case 'weekly': {
      const weekdays = rule.weekdays.length > 0 ? [...rule.weekdays].sort() : [getISODay(start)];
      const days = weekdays.map((weekday) => weekdayName(weekday, 'short')).join(', ');
      return rule.interval === 1 ? `Chaque semaine : ${days}` : `Toutes les ${rule.interval} semaines : ${days}`;
    }
    case 'monthly':
      return rule.interval === 1
        ? `Chaque mois, le ${getDate(start)}`
        : `Tous les ${rule.interval} mois, le ${getDate(start)}`;
  }
}

export const recurrence = {
  label: 'Répéter',
  every: 'Tous les',
  weekdaysLabel: 'Jours',
  untilLabel: 'Jusqu’au (optionnel)',
  frequencyLabels,
  unitLabels,
  /** "Chaque semaine : mar., jeu. · jusqu’au sam. 30 mai" */
  describe(rule: RecurrenceRule, startDate: string): string {
    const until = rule.until === null ? '' : ` · jusqu’au ${formatShortDate(rule.until)}`;
    return `${describeFrequency(rule, startDate)}${until}`;
  },
  scopeQuestionEdit: 'Cette tâche se répète. Que veux-tu modifier ?',
  scopeQuestionDelete: 'Cette tâche se répète. Que veux-tu supprimer ?',
  scopeThis: 'Cette occurrence',
  scopeFollowing: 'Celle-ci et les suivantes',
  deleteThis: 'Supprimer cette occurrence',
  deleteFollowing: 'Supprimer celle-ci et les suivantes',
  deleteSeriesQuestion: (title: string) => `Supprimer « ${title} » et toutes ses répétitions ?`,
} as const;
