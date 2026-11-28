import { CategoryManager } from '../categories/category-manager';
import { GoalManager } from '../goals/goal-manager';
import { fr } from '../../i18n/fr';
import { GoogleCalendarSettings } from './google-calendar-settings';
import { PlannerSettings } from './planner-settings';
import { PrayerSettings } from './prayer-settings';
import { SyncSettings } from './sync-settings';
import { ThemePicker } from './theme-picker';
import styles from './settings-page.module.css';

export function SettingsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{fr.settings.title}</h1>
      <ThemePicker />
      <CategoryManager />
      <GoalManager />
      <PrayerSettings />
      <GoogleCalendarSettings />
      <PlannerSettings />
      <SyncSettings />
    </div>
  );
}
