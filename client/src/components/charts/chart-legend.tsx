import styles from './chart-legend.module.css';

/** Legend of the "value over track" encoding: solid = value, light = track. */
export function ChartLegend({ value, track }: { value: string; track: string }) {
  return (
    <ul className={styles.legend}>
      <li>
        <span className={styles.swatch} data-kind="value" aria-hidden />
        {value}
      </li>
      <li>
        <span className={styles.swatch} data-kind="track" aria-hidden />
        {track}
      </li>
    </ul>
  );
}
