import type { AsrMadhab, PrayerMethod, PrayerName } from '@todoapp/shared';

const names: Record<PrayerName, string> = {
  fajr: 'Fajr',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

const methodLabels: Record<PrayerMethod, string> = {
  muslimWorldLeague: 'Ligue islamique mondiale (18° / 17°)',
  france12: 'France – UOIF (12°)',
  france15: 'France (15°)',
  egyptian: 'Égypte',
  karachi: 'Karachi',
  ummAlQura: 'Umm al-Qura (La Mecque)',
  dubai: 'Dubaï',
  moonsightingCommittee: 'Moonsighting Committee',
  northAmerica: 'Amérique du Nord (ISNA)',
  kuwait: 'Koweït',
  qatar: 'Qatar',
  singapore: 'Singapour',
  tehran: 'Téhéran',
  turkey: 'Turquie (Diyanet)',
};

const madhabLabels: Record<AsrMadhab, string> = {
  shafi: 'Shafiite, malikite, hanbalite',
  hanafi: 'Hanafite (Asr plus tard)',
};

export const prayers = {
  title: 'Prières',
  names,
  methodLabels,
  madhabLabels,
  count: (done: number, total: number) => `${done}/${total}`,
  weekCount: (done: number, total: number) => `Prières : ${done}/${total}`,
  markDone: (name: string, time: string) => `${name} ${time} : marquer comme faite`,
  markOpen: (name: string, time: string) => `${name} ${time} : marquer comme non faite`,
  settings: {
    enabled: 'Afficher les horaires de prière',
    locationTitle: 'Position',
    useMyLocation: 'Utiliser ma position',
    locating: 'Localisation…',
    locationError: 'Position indisponible : saisis la latitude et la longitude.',
    locationLabel: 'Nom du lieu (optionnel)',
    locationPlaceholder: 'Ex. Bruxelles',
    latitude: 'Latitude',
    longitude: 'Longitude',
    method: 'Méthode de calcul',
    madhab: 'Calcul de l’Asr',
    notifications: 'Notification avant chaque prière',
    notificationsOff: 'Désactivée',
    notifyBefore: (minutes: number) => `${minutes} min avant`,
    notificationsHint:
      'Les notifications ne s’affichent que lorsque l’app est ouverte (au premier plan ou en arrière-plan récent) : un rappel sans app ouverte demanderait un service d’envoi sur Internet.',
    notificationsDenied: 'Notifications refusées : autorise-les dans les réglages de l’appareil.',
    save: 'Enregistrer',
    saved: 'Enregistré.',
    invalid: 'Position invalide : latitude entre -90 et 90, longitude entre -180 et 180.',
    needLocation: 'Indique une position pour calculer les horaires.',
  },
  notification: (name: string, time: string, minutes: number) => `${name} à ${time} (dans ${minutes} min)`,
} as const;
