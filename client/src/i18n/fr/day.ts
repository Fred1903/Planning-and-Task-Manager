import type { TodoPriority } from '@todoapp/shared';

const priorityGroupLabels: Record<TodoPriority, string> = {
  mandatory: 'Obligations fixes',
  important: 'Importants',
  optional: 'Facultatifs',
};

export const day = {
  previousDay: 'Jour précédent',
  nextDay: 'Jour suivant',
  backToToday: 'Aujourd’hui',
  progress: (done: number, total: number) => `${done} / ${total} terminé${done > 1 ? 's' : ''}`,
  progressLabel: 'Progression du jour',
  nothingPlanned: 'Rien de prévu ce jour-là. Ajoute une tâche ci-dessus ✨',
  allDone: 'Tout est fait pour aujourd’hui, bravo !',
  nextUp: 'À suivre',
  inProgress: 'En cours',
  checklistTitle: 'Mes tâches',
  timelineTitle: 'Planning',
  timelineHint: 'Donne une heure à une tâche pour la voir sur le planning.',
  overdueTitle: 'En retard',
  overdueHint: 'Ces tâches ne sont pas faites. Reporte-les ou modifie-les.',
  moveToToday: 'Reporter à aujourd’hui',
  editTitle: 'Modifier la tâche',
  timeRange: (start: string, end: string) => `${start} – ${end}`,
  priorityGroupLabels,
} as const;
