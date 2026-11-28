import { useState } from 'react';
import {
  addDaysToLocalDate,
  compareDayTodos,
  dayOf,
  DAYS_PER_WEEK,
  type Category,
  type DateRange,
  type TodoInstance,
} from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategoryBadge } from '../../components/category-badge';
import { Confirmation } from '../../components/confirmation';
import { useReviewActions } from '../../hooks/use-reviews';
import { useTodoActions, useTodoInstances } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatShortDate } from '../../i18n/format';
import styles from './carry-over-list.module.css';
import sectionStyles from './week-review.module.css';

function CarryOverItem({ instance, categories }: { instance: TodoInstance; categories: readonly Category[] }) {
  const { postponeTo, unplan } = useReviewActions();
  const { removeInstance } = useTodoActions();
  const day = dayOf(instance) ?? '';
  const [date, setDate] = useState(addDaysToLocalDate(day, DAYS_PER_WEEK));
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <li className={styles.item}>
      <div className={styles.text}>
        <span className={styles.title}>{instance.title}</span>
        <span className={styles.meta}>
          {formatShortDate(day)} · <CategoryBadge categoryId={instance.categoryId} categories={categories} />
        </span>
      </div>
      {confirmDelete ? (
        <Confirmation
          message={fr.todos.deleteQuestion(instance.title)}
          actions={[{ label: fr.actions.confirmDelete, onClick: () => void removeInstance(instance, 'this') }]}
          onCancel={() => setConfirmDelete(false)}
        />
      ) : (
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => void postponeTo(instance, addDaysToLocalDate(day, DAYS_PER_WEEK))}>
            {fr.review.nextWeek}
          </Button>
          <span className={styles.dateChoice}>
            <input type="date" aria-label={fr.review.postponeTo} value={date} onChange={(event) => setDate(event.target.value)} />
            <Button variant="secondary" disabled={date === ''} onClick={() => void postponeTo(instance, date)}>
              {fr.review.postpone}
            </Button>
          </span>
          {instance.recurrence === null && (
            <Button variant="ghost" onClick={() => void unplan(instance)}>{fr.review.backToUnplanned}</Button>
          )}
          <Button variant="ghost" onClick={() => setConfirmDelete(true)}>{fr.actions.delete}</Button>
        </div>
      )}
    </li>
  );
}

/** Unfinished to-dos of the week; each one is handled only when the user chooses. */
export function CarryOverList({ week, categories }: { week: DateRange; categories: readonly Category[] }) {
  const instances = useTodoInstances(week);
  const dayKey = (instance: TodoInstance) => dayOf(instance) ?? '';
  const open = (instances ?? [])
    .filter((instance) => instance.completedAt === null)
    .sort((a, b) => dayKey(a).localeCompare(dayKey(b)) || compareDayTodos(a, b));

  return (
    <section className={sectionStyles.section}>
      <h3 className={sectionStyles.sectionTitle}>{fr.review.carryOverTitle}</h3>
      <p className={sectionStyles.hint}>{open.length === 0 ? fr.review.carryOverEmpty : fr.review.carryOverHint}</p>
      <ul className={sectionStyles.plainList}>
        {open.map((instance) => (
          <CarryOverItem key={instance.key} instance={instance} categories={categories} />
        ))}
      </ul>
    </section>
  );
}
