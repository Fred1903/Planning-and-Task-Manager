import { useState } from 'react';
import { getCategoryColor, type Category, type Goal } from '@todoapp/shared';
import { Button } from '../../components/button';
import { Confirmation } from '../../components/confirmation';
import { useCategories } from '../../hooks/use-categories';
import { useGoalActions, useGoals } from '../../hooks/use-goals';
import { fr } from '../../i18n/fr';
import { categoryLabel, describeGoal } from '../../i18n/labels';
import { GoalForm } from './goal-form';
import styles from './goal-manager.module.css';

function GoalRow({ goal, categories }: { goal: Goal; categories: readonly Category[] }) {
  const [mode, setMode] = useState<'view' | 'edit' | 'confirmDelete'>('view');
  const { updateGoal, removeGoal } = useGoalActions();
  const label = categoryLabel(goal.categoryId, categories);

  if (mode === 'edit') {
    return <GoalForm initial={goal} submitLabel={fr.actions.save} onSubmit={(input) => updateGoal(goal.id, input)} onDone={() => setMode('view')} />;
  }
  return (
    <div className={styles.row} style={{ '--category-color': getCategoryColor(goal.categoryId, categories) }}>
      <div className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.description}>{describeGoal(goal)}</span>
      </div>
      {mode === 'confirmDelete' ? (
        <Confirmation
          message={fr.goals.deleteQuestion(label)}
          actions={[{ label: fr.actions.confirmDelete, onClick: () => void removeGoal(goal.id) }]}
          onCancel={() => setMode('view')}
        />
      ) : (
        <div className={styles.actions}>
          <Button variant="ghost" onClick={() => setMode('edit')}>{fr.actions.edit}</Button>
          <Button variant="ghost" onClick={() => setMode('confirmDelete')}>{fr.actions.delete}</Button>
        </div>
      )}
    </div>
  );
}

export function GoalManager() {
  const goals = useGoals();
  const categories = useCategories();
  const { createGoal } = useGoalActions();

  if (goals === undefined || categories === undefined) {
    return null;
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{fr.goals.title}</h2>
      {goals.length === 0 && <p className={styles.empty}>{fr.goals.empty}</p>}
      <ul className={styles.list}>
        {goals.map((goal) => (
          <li key={goal.id}>
            <GoalRow goal={goal} categories={categories} />
          </li>
        ))}
      </ul>
      <div className={styles.newCard}>
        <h3 className={styles.newTitle}>{fr.goals.newGoal}</h3>
        <GoalForm initial={null} submitLabel={fr.actions.add} onSubmit={createGoal} />
      </div>
    </section>
  );
}
