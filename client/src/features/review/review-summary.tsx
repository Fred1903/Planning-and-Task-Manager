import { toPercent, type ReviewTotals } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
import styles from './review-summary.module.css';
import sectionStyles from './week-review.module.css';

interface ReviewSummaryProps {
  totals: ReviewTotals;
  postponedCount: number;
  prayers: { done: number; total: number } | undefined;
}

export function ReviewSummary({ totals, postponedCount, prayers }: ReviewSummaryProps) {
  const rate =
    totals.plannedMinutes > 0
      ? toPercent(totals.realizedMinutes, totals.plannedMinutes)
      : toPercent(totals.doneCount, totals.totalCount);
  const stats = [
    { label: fr.review.plannedTime, value: formatDuration(totals.plannedMinutes) },
    { label: fr.review.realizedTime, value: formatDuration(totals.realizedMinutes) },
    { label: fr.review.timeRate, value: `${rate} %`, highlight: true },
    { label: fr.review.done, value: String(totals.doneCount) },
    { label: fr.review.notDone, value: String(totals.totalCount - totals.doneCount) },
    { label: fr.review.postponed, value: String(postponedCount) },
    ...(prayers ? [{ label: fr.prayers.title, value: fr.prayers.count(prayers.done, prayers.total) }] : []),
  ];

  return (
    <section className={sectionStyles.section}>
      <h3 className={sectionStyles.sectionTitle}>{fr.review.summaryTitle}</h3>
      <dl className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat} data-highlight={stat.highlight === true}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
