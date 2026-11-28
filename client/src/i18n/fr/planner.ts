const slots = (count: number) => `${count} créneau${count > 1 ? 'x' : ''}`;

export const planner = {
  open: 'Proposer un planning',
  title: 'Proposition de planning',
  backToWeek: '← Retour à la semaine',
  intro:
    'Voici des créneaux pour atteindre tes objectifs et terminer tes to-dos à échéance. Décoche ce que tu ne veux pas, puis ajoute le reste : tu pourras tout modifier ensuite.',
  nothing: 'Rien à proposer : tes objectifs de la semaine sont déjà planifiés et aucun to-do en vrac n’arrive à échéance.',
  apply: (count: number) => `Ajouter ${slots(count)}`,
  applied: (count: number) => `${slots(count)} ajouté${count > 1 ? 's' : ''} au planning.`,
  unplacedTitle: 'Pas de place trouvée',
  unplacedHint: 'Ces séances ne rentrent pas avec tes limites (charge maximale, pauses, échéance). Tu peux les planifier à la main ou ajuster les réglages.',
  unplacedItem: (title: string, duration: string, deadline: string) => `${title} · ${duration} (avant le ${deadline})`,
  fromGoal: 'Objectif',
  fromTodo: 'To-do à échéance',
  settings: {
    title: 'Aide à la planification',
    hint: 'Limites utilisées pour proposer un planning (onglet Semaine → « Proposer un planning »).',
    dayStart: 'Pas avant',
    dayEnd: 'Pas après',
    maxHoursPerDay: 'Charge maximale par jour (heures)',
    sessionMinutes: 'Durée maximale d’une séance (min)',
    breakMinutes: 'Pause entre deux activités (min)',
    maxActivities: 'Activités différentes par jour (max)',
    save: 'Enregistrer',
    saved: 'Enregistré.',
    invalid: 'Valeurs invalides : vérifie les horaires (début avant fin) et les nombres.',
  },
} as const;
