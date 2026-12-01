import { META_KEYS, SEED_RECORD_TIMESTAMP } from '../config/constants';
import { SEED_CATEGORIES } from '../config/seed-categories';
import { seedRepository } from '../db/seed-repository';

export const seedService = {
  ensureCategoriesSeeded(): Promise<void> {
    return seedRepository.runOnce(META_KEYS.categoriesSeeded, () =>
      SEED_CATEGORIES.map(({ id, ...input }) => ({
        id,
        createdAt: SEED_RECORD_TIMESTAMP,
        updatedAt: SEED_RECORD_TIMESTAMP,
        deletedAt: null,
        ...input,
      })),
    );
  },
};
