import type { SyncRecord } from './sync-record';

/** A category (parentId = null) or a sub-category (parentId = id of a top-level category). */
export interface Category extends SyncRecord {
  name: string;
  color: string;
  icon: string | null;
  parentId: string | null;
}

export interface CategoryInput {
  name: string;
  color: string;
  icon: string | null;
  parentId: string | null;
}

export type CategoryChanges = Pick<CategoryInput, 'name' | 'color' | 'icon'>;

export interface CategoryNode {
  category: Category;
  children: Category[];
}

export type CategoryValidationError =
  | 'nameRequired'
  | 'nameTooLong'
  | 'invalidColor'
  | 'parentNotFound'
  | 'parentIsSubCategory'
  | 'duplicateName';

export type CategoryError = CategoryValidationError | 'categoryNotFound';

export type CategoryResult = { ok: true } | { ok: false; errors: CategoryError[] };
