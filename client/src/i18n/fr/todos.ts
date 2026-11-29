import {
  TODO_ESTIMATE_MAX_MINUTES,
  TODO_TITLE_MAX_LENGTH,
  type DueBucket,
  type TodoError,
  type TodoGroupBy,
  type TodoPriority,
} from '@todoapp/shared';

const priorityLabels: Record<TodoPriority, string> = {
  mandatory: 'Obligatoire',
  important: 'Important',
  optional: 'Facultatif',
};

const dueBucketLabels: Record<DueBucket, string> = {
  overdue: 'En retard',
  today: 'Aujourd’hui',
  soon: 'Dans les 7 jours',
  later: 'Plus tard',
  past: 'Échéance passée',
  none: 'Sans échéance',
};

const groupByLabels: Record<TodoGroupBy, string> = {
  category: 'Catégorie',
  dueDate: 'Échéance',
  priority: 'Priorité',
};

const errors: Record<TodoError, string> = {
  titleRequired: 'L’intitulé est obligatoire.',
  titleTooLong: `L’intitulé ne doit pas dépasser ${TODO_TITLE_MAX_LENGTH} caractères.`,
  invalidDueDate: 'L’échéance est invalide.',
  invalidScheduledDate: 'La date prévue est invalide.',
  invalidStartTime: 'L’heure de début est invalide.',
  startTimeWithoutDate: 'Choisis un jour pour pouvoir fixer une heure.',
  endsAfterMidnight: 'L’activité doit se terminer avant minuit.',
  invalidEstimate: `La durée doit être un nombre entier de minutes (max ${TODO_ESTIMATE_MAX_MINUTES}).`,
  recurrenceWithoutDate: 'Choisis un jour de début pour répéter cette tâche.',
  invalidRecurrence: 'La répétition est invalide (intervalle ou date de fin).',
  categoryNotFound: 'Cette catégorie n’existe plus.',
  todoNotFound: 'Ce to-do n’existe plus.',
};

export const todos = {
  title: 'To-do list',
  quickAddPlaceholder: 'Ajouter un to-do… (ex. Lire le chapitre 3)',
  empty: 'Rien ici pour l’instant. Ajoute ton premier to-do ci-dessus.',
  emptyFiltered: 'Aucun to-do ne correspond à ces filtres.',
  groupBy: 'Regrouper par',
  filterCategory: 'Catégorie',
  allCategories: 'Toutes les catégories',
  showCompleted: (count: number) => `Afficher les terminés (${count})`,
  markDone: (title: string) => `Marquer « ${title} » comme terminé`,
  markOpen: (title: string) => `Marquer « ${title} » comme à faire`,
  deleteQuestion: (title: string) => `Supprimer « ${title} » ?`,
  titleLabel: 'Intitulé',
  categoryLabel: 'Catégorie',
  priorityLabel: 'Priorité',
  dueDateLabel: 'Échéance',
  scheduledDateLabel: 'Prévu le',
  startTimeLabel: 'Début',
  endTimeLabel: 'Fin',
  estimateLabel: 'Durée',
  unschedule: 'Remettre en vrac',
  actionsFor: (title: string) => `Actions pour « ${title} »`,
  actualTime: (duration: string) => `⏱ ${duration}`,
  addActualTime: '⏱ Temps passé ?',
  actualTimeLabel: 'Temps réellement passé (min)',
  asPlanned: 'Comme prévu',
  due: (date: string) => `Échéance ${date}`,
  overdue: (date: string) => `En retard · ${date}`,
  scheduled: (date: string, time: string | null) => `Prévu ${date}${time ? ` · ${time}` : ''}`,
  priorityLabels,
  dueBucketLabels,
  groupByLabels,
  errors,
} as const;
