import { toPercent, type ReviewRow } from '@todoapp/shared';
import { ProgressBar } from '../../components/progress-bar';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
import { formatGoalAmount, reviewLabel } from '../../i18n/labels';
import sectionStyles from './week-review.module.css';
import styles from './review-category-table.module.css';

/** Progress of a row: against its goal when it has one, otherwise realized vs planned. */
function rowPercent(row: ReviewRow): number {
  if (row.goal !== null) return row.goal.percent;
  return row.plannedMinutes > 0
    ? toPercent(row.realizedMinutes, row.plannedMinutes)
    : toPercent(row.doneCount, row.plannedCount);
}

export function ReviewCategoryTable({ rows }: { rows: readonly ReviewRow[] }) {
  const { columns } = fr.review;
  const shownRoots = new Set(rows.filter((row) => row.depth === 0).map((row) => row.rootName));

  return (
    <section className={sectionStyles.section}>
      <h3 className={sectionStyles.sectionTitle}>{fr.review.categoriesTitle}</h3>
      <div className={styles.table} role="table">
        <div className={styles.headerRow} role="row">
          {[columns.category, columns.planned, columns.realized, columns.goal, columns.progress, columns.missed].map((label) => (
            <span key={label} role="columnheader">{label}</span>
          ))}
        </div>
        {rows.map((row) => {
          const label = reviewLabel(row);
          const percent = rowPercent(row);
          const missed = row.plannedCount - row.doneCount;
          return (
            <div
              key={row.categoryId ?? 'none'}
              className={styles.row}
              role="row"
              data-depth={row.depth}
              style={{ '--category-color': row.color ?? undefined }}
            >
              <span className={styles.name} role="cell">
                <span className={styles.dot} aria-hidden />
                {row.depth === 1 && shownRoots.has(row.rootName) ? row.subName : label}
              </span>
              <span role="cell" data-label={columns.planned}>{formatDuration(row.plannedMinutes)}</span>
              <span role="cell" data-label={columns.realized}>{formatDuration(row.realizedMinutes)}</span>
              <span role="cell" data-label={columns.goal}>{row.goal ? formatGoalAmount(row.goal.unit, row.goal.target) : '—'}</span>
              <span className={styles.progress} role="cell">
                <ProgressBar percent={percent} label={`${label} ${percent} %`} />
                <span className={styles.percent} data-low={percent < 50}>{percent} %</span>
              </span>
              <span role="cell" data-label={columns.missed}>{missed > 0 ? fr.review.missedCount(missed) : '—'}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
