import type { Category, CategoryMinutes } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
import styles from './category-minutes-bar.module.css';

interface CategoryMinutesBarProps {
  minutes: readonly CategoryMinutes[];
  categories: readonly Category[];
  withLegend: boolean;
}

/** Stacked bar of planned time per top-level category, optionally with a legend. */
export function CategoryMinutesBar({ minutes, categories, withLegend }: CategoryMinutesBarProps) {
  if (minutes.length === 0) {
    return withLegend ? <p className={styles.empty}>{fr.calendar.year.noPlannedTime}</p> : null;
  }

  const segments = minutes.map(({ rootCategoryId, minutes: total }) => {
    const category = categories.find((candidate) => candidate.id === rootCategoryId);
    return {
      key: rootCategoryId ?? 'none',
      name: category?.name ?? fr.categories.none,
      color: category?.color,
      total,
    };
  });

  return (
    <div className={styles.wrapper}>
      <div className={styles.bar} role="img" aria-label={segments.map((s) => `${s.name} ${formatDuration(s.total)}`).join(', ')}>
        {segments.map((segment) => (
          <span
            key={segment.key}
            className={styles.segment}
            title={`${segment.name} · ${formatDuration(segment.total)}`}
            style={{ '--grow': segment.total, '--category-color': segment.color }}
          />
        ))}
      </div>
      {withLegend && (
        <ul className={styles.legend}>
          {segments.map((segment) => (
            <li key={segment.key} style={{ '--category-color': segment.color }}>
              <span className={styles.dot} aria-hidden />
              {segment.name} · {formatDuration(segment.total)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
