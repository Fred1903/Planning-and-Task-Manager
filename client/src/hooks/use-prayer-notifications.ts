import { useEffect } from 'react';
import { computePrayerTimes, parseLocalDate, timeToMinutes } from '@todoapp/shared';
import { fr } from '../i18n/fr';
import { useToday } from './use-clock';
import { usePrayerSettings } from './use-prayers';

const MS_PER_MINUTE = 60_000;

async function notify(title: string): Promise<void> {
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) {
    await registration.showNotification(title, { tag: title, icon: '/pwa-192.png' });
  } else {
    new Notification(title);
  }
}

/**
 * Reminds the user before each of today's prayers while the app is running.
 * Browsers give web apps no way to schedule a local notification once the app is closed.
 */
export function usePrayerNotifications(): void {
  const settings = usePrayerSettings();
  const today = useToday();

  useEffect(() => {
    const minutesBefore = settings?.notifyMinutesBefore ?? null;
    if (settings === undefined || !settings.enabled || minutesBefore === null) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const midnight = parseLocalDate(today).getTime();
    const timers = computePrayerTimes(today, settings).flatMap((entry) => {
      const prayerMinutes = timeToMinutes(entry.time);
      const notifyAt = midnight + (prayerMinutes - minutesBefore) * MS_PER_MINUTE;
      const delay = notifyAt - Date.now();
      if (delay <= 0) return [];
      const title = fr.prayers.notification(fr.prayers.names[entry.prayer], entry.time, minutesBefore);
      return [setTimeout(() => void notify(title), delay)];
    });
    return () => timers.forEach(clearTimeout);
  }, [settings, today]);
}
