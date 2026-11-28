import type { TabId, ThemeId } from '../../config/constants';

const tabLabels: Record<TabId, string> = {
  day: 'Journée',
  todos: 'To-do',
  settings: 'Réglages',
};

const themeLabels: Record<ThemeId, string> = {
  light: 'Clair',
  dark: 'Sombre',
};

export const common = {
  app: {
    title: 'Planning',
    navigation: 'Navigation principale',
    tabLabels,
  },
  actions: {
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    confirmDelete: 'Oui, supprimer',
  },
  settings: {
    title: 'Réglages',
    theme: 'Thème',
    themeLabels,
  },
} as const;
