import {
  computeGoalProgress,
  getCategoryColor,
  type Category,
  type DateRange,
  type GoalPeriod,
  type TodoInstance,
} from '@todoapp/shared';
import { ProgressBar } from '../../components/progress-bar';
import { useGoals } from '../../hooks/use-goals';
import { fr } from '../../i18n/fr';
import { categoryLabel, describeGoal, formatGoalAmount } from '../../i18n/labels';
import styles from './goal-progress-list.module.css';

interface GoalProgressListProps {
  period: GoalPeriod;
  range: DateRange;
  /** To-dos shown in the range (recurring ones expanded). */
  instances: readonly TodoInstance[];
  categories: readonly Category[];
}

/** Progress of the week's or month's goals, counted from checked to-dos only. */
export function GoalProgressList({ period, range, instances, categories }: GoalProgressListProps) {
  const goals = (useGoals() ?? []).filter((goal) => goal.period === period);

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>{period === 'week' ? fr.goals.weekTitle : fr.goals.monthTitle}</h2>
      {goals.length === 0 && <p className={styles.empty}>{fr.goals.noGoalsForPeriod}</p>}
      <ul className={styles.list}>
        {goals.map((goal) => {
          const progress = computeGoalProgress(goal, instances, range, categories);
          const label = categoryLabel(goal.categoryId, categories);
          return (
            <li key={goal.id} className={styles.goal} style={{ '--category-color': getCategoryColor(goal.categoryId, categories) }}>
              <div className={styles.header}>
                <span className={styles.label}>{label}</span>
                <span className={styles.value} data-complete={progress.percent >= 100}>
                  {formatGoalAmount(goal.unit, progress.realized)} / {formatGoalAmount(goal.unit, goal.target)}
                </span>
              </div>
              <ProgressBar percent={progress.percent} label={fr.goals.progressLabel(label)} />
              <span className={styles.details}>
                {describeGoal(goal)} · {fr.goals.planned(formatGoalAmount(goal.unit, progress.planned))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
