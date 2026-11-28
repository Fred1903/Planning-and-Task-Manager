import styles from './column-chart.module.css';

export interface ChartColumn {
  key: string;
  label: string;
  value: number;
  /** Lighter bar behind the value, e.g. planned time behind realized time. */
  track?: number;
  tooltip: string;
}

interface ColumnChartProps {
  label: string;
  columns: readonly ChartColumn[];
  /** Axis values, from 0 to the top of the scale. */
  ticks: readonly number[];
  formatTick: (value: number) => string;
}

const toPercent = (value: number, max: number) => `${max === 0 ? 0 : Math.min(100, (value / max) * 100)}%`;

/** Vertical columns on one value axis, with a tooltip on hover and keyboard focus. */
export function ColumnChart({ label, columns, ticks, formatTick }: ColumnChartProps) {
  const max = ticks[ticks.length - 1] ?? 0;

  return (
    <figure className={styles.chart} aria-label={label}>
      <div className={styles.axis} aria-hidden>
        {ticks.map((tick) => (
          <span key={tick} className={styles.tick} style={{ bottom: toPercent(tick, max) }}>
            {formatTick(tick)}
          </span>
        ))}
      </div>
      <div className={styles.plot}>
        {ticks.map((tick) => (
          <span key={tick} className={styles.grid} style={{ bottom: toPercent(tick, max) }} aria-hidden />
        ))}
        {columns.map((column) => (
          <div key={column.key} className={styles.column} tabIndex={0} aria-label={column.tooltip}>
            <div className={styles.bars}>
              {column.track !== undefined && <span className={styles.track} style={{ height: toPercent(column.track, max) }} />}
              <span className={styles.value} style={{ height: toPercent(column.value, max) }} />
            </div>
            <span className={styles.label} aria-hidden>
              {column.label}
            </span>
            <span className={styles.tooltip} role="tooltip">
              {column.tooltip}
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}
