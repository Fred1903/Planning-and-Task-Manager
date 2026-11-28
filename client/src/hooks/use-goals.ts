import { useLiveQuery } from 'dexie-react-hooks';
import type { Goal } from '@todoapp/shared';
import { goalService } from '../services/goal-service';

/** Active goals. */
export function useGoals(): Goal[] | undefined {
  return useLiveQuery(async () => (await goalService.listAll()).filter((goal) => goal.deletedAt === null), []);
}

export function useGoalActions() {
  return {
    createGoal: goalService.create,
    updateGoal: goalService.update,
    removeGoal: goalService.remove,
  };
}
