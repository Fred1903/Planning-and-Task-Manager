import styles from './progress-bar.module.css';

/** Thin horizontal bar filled to `percent` (0–100). */
export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div
      className={styles.bar}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      style={{ '--percent': `${percent}%` }}
    />
  );
}
