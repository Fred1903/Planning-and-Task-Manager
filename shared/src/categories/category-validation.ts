import { CATEGORY_NAME_MAX_LENGTH, HEX_COLOR_PATTERN } from '../config/constants';
import type { Category, CategoryInput, CategoryValidationError } from '../types/category';

function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase();
}

/**
 * Validates a category before creation or update.
 * `editingId` excludes the edited category from parent and duplicate checks.
 */
export function validateCategoryInput(
  input: CategoryInput,
  existing: readonly Category[],
  editingId: string | null = null,
): CategoryValidationError[] {
  const errors: CategoryValidationError[] = [];
  const name = input.name.trim();
  const others = existing.filter(
    (category) => category.deletedAt === null && category.id !== editingId,
  );

  if (name.length === 0) {
    errors.push('nameRequired');
  } else if (name.length > CATEGORY_NAME_MAX_LENGTH) {
    errors.push('nameTooLong');
  }

  if (!HEX_COLOR_PATTERN.test(input.color)) {
    errors.push('invalidColor');
  }

  if (input.parentId !== null) {
    const parent = others.find((category) => category.id === input.parentId);
    if (parent === undefined) {
      errors.push('parentNotFound');
    } else if (parent.parentId !== null) {
      errors.push('parentIsSubCategory');
    }
  }

  const isDuplicate =
    name.length > 0 &&
    others.some(
      (category) =>
        category.parentId === input.parentId &&
        normalizeName(category.name) === normalizeName(name),
    );
  if (isDuplicate) {
    errors.push('duplicateName');
  }

  return errors;
}
