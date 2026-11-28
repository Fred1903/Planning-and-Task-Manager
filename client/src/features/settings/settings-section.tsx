import type { ReactNode } from 'react';
import { Icon } from '../../components/icon';
import styles from './settings-section.module.css';

/** Collapsible settings card; closed by default so the page stays short. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={styles.section}>
      <summary className={styles.summary}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.chevron}>
          <Icon name="chevronRight" />
        </span>
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
