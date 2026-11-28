import { META_KEYS } from '../config/constants';
import { SEED_CATEGORIES } from '../config/seed-categories';
import { seedRepository } from '../db/seed-repository';
import { newSyncFields } from './record-factory';

export const seedService = {
  ensureCategoriesSeeded(): Promise<void> {
    return seedRepository.runOnce(META_KEYS.categoriesSeeded, () =>
      SEED_CATEGORIES.map(({ id, ...input }) => ({ ...newSyncFields(id), ...input })),
    );
  },
};
