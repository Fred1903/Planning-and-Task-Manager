import { describe, expect, it } from 'vitest';
import { CATEGORY_NAME_MAX_LENGTH } from '../config/constants';
import type { CategoryInput } from '../types/category';
import { validateCategoryInput } from './category-validation';
import { makeCategory } from './test-fixtures';

const validInput: CategoryInput = { name: 'Sport', color: '#a1b2c3', icon: null, parentId: null };

const existing = [
  makeCategory({ id: 'cours', name: 'Cours' }),
  makeCategory({ id: 'maths', name: 'Maths', parentId: 'cours' }),
  makeCategory({ id: 'old', name: 'Ancien', deletedAt: '2026-02-01T00:00:00.000Z' }),
];

describe('validateCategoryInput', () => {
  it('accepts a valid category', () => {
    expect(validateCategoryInput(validInput, existing)).toEqual([]);
  });

  it('rejects an empty or too long name', () => {
    expect(validateCategoryInput({ ...validInput, name: '   ' }, existing)).toEqual(['nameRequired']);
    const longName = 'x'.repeat(CATEGORY_NAME_MAX_LENGTH + 1);
    expect(validateCategoryInput({ ...validInput, name: longName }, existing)).toEqual(['nameTooLong']);
  });

  it('rejects an invalid color', () => {
    expect(validateCategoryInput({ ...validInput, color: 'red' }, existing)).toEqual(['invalidColor']);
  });

  it('rejects a missing, deleted or nested parent', () => {
    expect(validateCategoryInput({ ...validInput, parentId: 'nope' }, existing)).toEqual(['parentNotFound']);
    expect(validateCategoryInput({ ...validInput, parentId: 'old' }, existing)).toEqual(['parentNotFound']);
    expect(validateCategoryInput({ ...validInput, parentId: 'maths' }, existing)).toEqual([
      'parentIsSubCategory',
    ]);
  });

  it('rejects a duplicate name among siblings, case-insensitively', () => {
    expect(validateCategoryInput({ ...validInput, name: ' cours ' }, existing)).toEqual(['duplicateName']);
    expect(
      validateCategoryInput({ ...validInput, name: 'MATHS', parentId: 'cours' }, existing),
    ).toEqual(['duplicateName']);
  });

  it('allows the same name under a different parent or after deletion', () => {
    expect(validateCategoryInput({ ...validInput, name: 'Maths' }, existing)).toEqual([]);
    expect(validateCategoryInput({ ...validInput, name: 'Ancien' }, existing)).toEqual([]);
  });

  it('ignores the edited category itself when checking duplicates', () => {
    expect(validateCategoryInput({ ...validInput, name: 'Cours' }, existing, 'cours')).toEqual([]);
  });
});
