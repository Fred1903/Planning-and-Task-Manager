import type { PaletteId, TabId, ThemeMode } from '../../config/constants';

const tabLabels: Record<TabId, string> = {
  day: 'Jour',
  week: 'Semaine',
  month: 'Mois',
  year: 'Année',
  todos: 'To-do',
  settings: 'Réglages',
};

const modeLabels: Record<ThemeMode, string> = {
  light: 'Clair',
  dark: 'Sombre',
  auto: 'Automatique',
};

const paletteLabels: Record<PaletteId, string> = {
  lavande: 'Lavande',
  sauge: 'Sauge',
  ocean: 'Océan',
  ambre: 'Ambre',
  rose: 'Rose',
};

export const common = {
  app: {
    title: 'Mon planning',
    navigation: 'Navigation principale',
    greeting: (name: string) => `Bonjour ${name}`,
    openSettings: 'Réglages',
    synced: 'Synchronisé',
    syncPending: 'Non synchronisé',
    tabLabels,
  },
  actions: {
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    more: 'Plus d’actions',
    confirmDelete: 'Oui, supprimer',
  },
  settings: {
    title: 'Réglages',
    appearance: 'Apparence',
    palette: 'Couleur',
    mode: 'Mode',
    modeLabels,
    paletteLabels,
    profile: 'Profil',
    nameLabel: 'Ton prénom (pour te dire bonjour)',
    namePlaceholder: 'Optionnel',
  },
} as const;
