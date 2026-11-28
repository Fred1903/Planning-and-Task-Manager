import { validateGoalInput, type Goal, type GoalInput, type GoalResult } from '@todoapp/shared';
import { categoryRepository } from '../db/category-repository';
import { inDataTransaction } from '../db/database';
import { goalRepository } from '../db/goal-repository';
import { newSyncFields, nowIso } from './record-factory';

/** beforeWeekday only applies to weekly goals. */
function normalize(input: GoalInput): GoalInput {
  return { ...input, beforeWeekday: input.period === 'week' ? input.beforeWeekday : null };
}

export const goalService = {
  listAll(): Promise<Goal[]> {
    return goalRepository.getAll();
  },

  create(input: GoalInput): Promise<GoalResult> {
    return inDataTransaction(async () => {
      const normalized = normalize(input);
      const errors = validateGoalInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      await goalRepository.save({ ...newSyncFields(), ...normalized });
      return { ok: true };
    });
  },

  update(id: string, input: GoalInput): Promise<GoalResult> {
    return inDataTransaction(async () => {
      const current = await goalRepository.getById(id);
      if (current === undefined || current.deletedAt !== null) {
        return { ok: false, errors: ['goalNotFound'] };
      }
      const normalized = normalize(input);
      const errors = validateGoalInput(normalized, await categoryRepository.getAll());
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      await goalRepository.save({ ...current, ...normalized, updatedAt: nowIso() });
      return { ok: true };
    });
  },

  async remove(id: string): Promise<GoalResult> {
    const current = await goalRepository.getById(id);
    if (current === undefined || current.deletedAt !== null) {
      return { ok: false, errors: ['goalNotFound'] };
    }
    const now = nowIso();
    await goalRepository.save({ ...current, deletedAt: now, updatedAt: now });
    return { ok: true };
  },
};
