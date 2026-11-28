import type { AddKind } from '../../config/constants';

const kindLabels: Record<AddKind, string> = {
  task: 'Tâche ponctuelle',
  event: 'Événement',
  class: 'Cours',
  recurring: 'Activité récurrente',
  goal: 'Objectif',
};

const kindHints: Record<AddKind, string> = {
  task: 'Une chose à faire, une seule fois',
  event: 'Rendez-vous, réunion… à une heure précise',
  class: 'Obligatoire, chaque semaine',
  recurring: 'Sport, lecture… chaque semaine',
  goal: 'Un volume à atteindre par semaine ou par mois',
};

export const add = {
  title: 'Ajouter',
  kindLabels,
  kindHints,
};
