import type { ReactNode } from 'react';
import { TABS, type TabId } from '../config/constants';
import { fr } from '../i18n/fr';
import styles from './app-shell.module.css';

interface AppShellProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  /** Wider content area, for pages with several columns on desktop. */
  wide: boolean;
  children: ReactNode;
}

export function AppShell({ activeTab, onTabChange, wide, children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.title}>{fr.app.title}</span>
        <nav className={styles.nav} aria-label={fr.app.navigation}>
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={styles.tab}
              aria-current={tab === activeTab ? 'page' : undefined}
              onClick={() => onTabChange(tab)}
            >
              {fr.app.tabLabels[tab]}
            </button>
          ))}
        </nav>
      </header>
      <main className={styles.main} data-wide={wide}>
        {children}
      </main>
    </div>
  );
}
