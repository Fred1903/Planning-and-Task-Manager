export const sync = {
  title: 'Synchronisation',
  never: 'Pas encore synchronisé avec le serveur.',
  lastSuccess: (when: string) => `Dernière synchronisation : ${when}.`,
  offline: 'Hors ligne : tes changements sont gardés sur cet appareil et seront envoyés au retour du réseau.',
  unreachable:
    'Serveur injoignable (PC éteint ou Tailscale déconnecté ?). Tes changements sont gardés sur cet appareil et seront envoyés dès que possible.',
  syncNow: 'Synchroniser maintenant',
  syncing: 'Synchronisation…',
  serverLabel: 'Adresse du serveur',
  serverPlaceholder: 'https://mon-pc.tailnet.ts.net',
  serverHint: 'Laisse vide si tu as ouvert l’app depuis l’adresse de ton serveur (cas normal).',
  saveServer: 'Enregistrer l’adresse',
} as const;
