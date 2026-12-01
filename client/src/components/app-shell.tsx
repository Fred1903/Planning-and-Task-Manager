import type { ReactNode } from 'react';
import { NAV_TABS, type TabId } from '../config/constants';
import { useProfileName } from '../hooks/use-profile';
import { useSyncStatus } from '../hooks/use-sync';
import { fr } from '../i18n/fr';
import { Icon, type IconName } from './icon';
import styles from './app-shell.module.css';

const TAB_ICONS: Record<TabId, IconName> = {
  day: 'day',
  week: 'week',
  month: 'month',
  year: 'year',
  todos: 'todos',
  settings: 'settings',
};

interface AppShellProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  /** Wider content area, for pages with several columns on desktop. */
  wide: boolean;
  /** Shows the floating "+" button when given. */
  onAdd: (() => void) | null;
  children: ReactNode;
}

function SyncBadge({ onOpenSettings }: { onOpenSettings: () => void }) {
  const status = useSyncStatus();
  if (status === undefined || (status.lastSuccessAt === null && status.lastError === null)) return null;
  if (status.lastError === 'auth') {
    return (
      <button type="button" className={styles.sync} data-ok="false" onClick={onOpenSettings}>
        <Icon name="cloudOff" size={14} />
        {fr.sync.badgeAuth}
      </button>
    );
  }
  const ok = status.lastError === null;
  return (
    <span className={styles.sync} data-ok={ok} role="status">
      <Icon name={ok ? 'check' : 'cloudOff'} size={14} />
      {ok ? fr.app.synced : fr.app.syncPending}
    </span>
  );
}

export function AppShell({ activeTab, onTabChange, wide, onAdd, children }: AppShellProps) {
  const name = useProfileName();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.title}>{fr.app.title}</span>
          {name && <span className={styles.greeting}>{fr.app.greeting(name)}</span>}
        </div>
        <nav className={styles.nav} aria-label={fr.app.navigation}>
          {NAV_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={styles.tab}
              aria-current={tab === activeTab ? 'page' : undefined}
              onClick={() => onTabChange(tab)}
            >
              <Icon name={TAB_ICONS[tab]} />
              <span>{fr.app.tabLabels[tab]}</span>
            </button>
          ))}
        </nav>
        <div className={styles.tools}>
          <SyncBadge onOpenSettings={() => onTabChange('settings')} />
          <button
            type="button"
            className={styles.iconButton}
            aria-label={fr.app.openSettings}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            onClick={() => onTabChange('settings')}
          >
            <Icon name="settings" />
          </button>
        </div>
      </header>
      <main className={styles.main} data-wide={wide}>
        {children}
      </main>
      {onAdd && (
        <button type="button" className={styles.fab} aria-label={fr.actions.add} onClick={onAdd}>
          <Icon name="plus" size={28} />
        </button>
      )}
    </div>
  );
}
