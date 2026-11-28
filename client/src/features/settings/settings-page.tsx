import { CategoryManager } from '../categories/category-manager';
import { GoalManager } from '../goals/goal-manager';
import { fr } from '../../i18n/fr';
import { GoogleCalendarSettings } from './google-calendar-settings';
import { PlannerSettings } from './planner-settings';
import { PrayerSettings } from './prayer-settings';
import { ProfileSettings } from './profile-settings';
import { SettingsSection } from './settings-section';
import { SyncSettings } from './sync-settings';
import { ThemePicker } from './theme-picker';
import styles from './settings-page.module.css';

export function SettingsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{fr.settings.title}</h1>
      <SettingsSection title={fr.settings.appearance}>
        <ThemePicker />
      </SettingsSection>
      <SettingsSection title={fr.settings.profile}>
        <ProfileSettings />
      </SettingsSection>
      <SettingsSection title={fr.categories.title}>
        <CategoryManager />
      </SettingsSection>
      <SettingsSection title={fr.goals.title}>
        <GoalManager />
      </SettingsSection>
      <SettingsSection title={fr.prayers.title}>
        <PrayerSettings />
      </SettingsSection>
      <SettingsSection title={fr.google.title}>
        <GoogleCalendarSettings />
      </SettingsSection>
      <SettingsSection title={fr.planner.settings.title}>
        <PlannerSettings />
      </SettingsSection>
      <SettingsSection title={fr.sync.title}>
        <SyncSettings />
      </SettingsSection>
    </div>
  );
}
