import { useState } from 'react';
import { addDaysToLocalDate, dayOf, toSeriesInstance, type Category, type Todo } from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategoryBadge } from '../../components/category-badge';
import { useReviewActions } from '../../hooks/use-reviews';
import { fr } from '../../i18n/fr';
import { formatShortDate } from '../../i18n/format';
import styles from './overdue-list.module.css';

function OverdueItem({ todo, categories, today }: { todo: Todo; categories: readonly Category[]; today: string }) {
  const { postponeTo, unplan } = useReviewActions();
  const [pickingDate, setPickingDate] = useState(false);
  const [date, setDate] = useState(today);
  const instance = toSeriesInstance(todo);
  const day = dayOf(todo);

  return (
    <li className={styles.item}>
      <div className={styles.text}>
        <span className={styles.itemTitle}>{todo.title}</span>
        <span className={styles.meta}>
          {day !== null && formatShortDate(day)}
          <CategoryBadge categoryId={todo.categoryId} categories={categories} />
        </span>
      </div>
      {pickingDate ? (
        <div className={styles.actions}>
          <input type="date" aria-label={fr.day.postponeTo} min={today} value={date} onChange={(event) => setDate(event.target.value)} />
          <Button variant="primary" disabled={date === ''} onClick={() => void postponeTo(instance, date)}>
            {fr.day.postpone}
          </Button>
          <Button variant="ghost" onClick={() => setPickingDate(false)}>
            {fr.actions.cancel}
          </Button>
        </div>
      ) : (
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => void postponeTo(instance, today)}>
            {fr.day.moveToToday}
          </Button>
          <Button variant="secondary" onClick={() => void postponeTo(instance, addDaysToLocalDate(today, 1))}>
            {fr.day.moveToTomorrow}
          </Button>
          <Button variant="secondary" onClick={() => setPickingDate(true)}>
            {fr.day.otherDate}
          </Button>
          {todo.scheduledDate !== null && (
            <Button variant="ghost" onClick={() => void unplan(instance)}>
              {fr.day.setAside}
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

/** Unfinished one-off to-dos from previous days. Never moved automatically: the user decides. */
export function OverdueList({ todos, categories, today }: { todos: readonly Todo[]; categories: readonly Category[]; today: string }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>
        {fr.day.overdueTitle}
        <span className={styles.count}>{todos.length}</span>
      </h2>
      <p className={styles.hint}>{fr.day.overdueHint}</p>
      <ul className={styles.list}>
        {todos.map((todo) => (
          <OverdueItem key={todo.id} todo={todo} categories={categories} today={today} />
        ))}
      </ul>
    </section>
  );
}
