import { describe, expect, it } from 'vitest';
import { makeCategory } from '../categories/test-fixtures';
import { CATEGORY_FILTER_ALL, CATEGORY_FILTER_NONE } from '../config/constants';
import { filterTodos, groupTodos } from './todo-grouping';
import { makeTodo } from './test-fixtures';

const TODAY = '2026-03-10';
const DONE = '2026-03-09T10:00:00.000Z';

const categories = [
  makeCategory({ id: 'sport', name: 'Sport' }),
  makeCategory({ id: 'cours', name: 'Cours' }),
  makeCategory({ id: 'anglais', name: 'Anglais', parentId: 'cours' }),
  makeCategory({ id: 'old', name: 'Old', deletedAt: '2026-02-01T00:00:00.000Z' }),
];

const todos = [
  makeTodo({ id: 'read', categoryId: 'anglais', dueDate: TODAY }),
  makeTodo({ id: 'homework', categoryId: 'cours', priority: 'mandatory', dueDate: '2026-03-01' }),
  makeTodo({ id: 'run', categoryId: 'sport', priority: 'optional', completedAt: DONE }),
  makeTodo({ id: 'loose' }),
  makeTodo({ id: 'orphan', categoryId: 'old' }),
  makeTodo({ id: 'deleted', deletedAt: DONE }),
];

const ids = (list: { id: string }[]) => list.map((todo) => todo.id);

describe('filterTodos', () => {
  it('hides deleted and, unless asked, completed to-dos', () => {
    expect(ids(filterTodos(todos, { category: CATEGORY_FILTER_ALL, showCompleted: false }, categories))).toEqual([
      'read',
      'homework',
      'loose',
      'orphan',
    ]);
    expect(
      ids(filterTodos(todos, { category: CATEGORY_FILTER_ALL, showCompleted: true }, categories)),
    ).toContain('run');
  });

  it('includes sub-categories when filtering on a top-level category', () => {
    expect(ids(filterTodos(todos, { category: 'cours', showCompleted: true }, categories))).toEqual([
      'read',
      'homework',
    ]);
    expect(ids(filterTodos(todos, { category: 'anglais', showCompleted: true }, categories))).toEqual(['read']);
  });

  it('treats to-dos of deleted categories as uncategorized', () => {
    expect(ids(filterTodos(todos, { category: CATEGORY_FILTER_NONE, showCompleted: true }, categories))).toEqual([
      'loose',
      'orphan',
    ]);
  });
});

describe('groupTodos', () => {
  const visible = filterTodos(todos, { category: CATEGORY_FILTER_ALL, showCompleted: true }, categories);

  it('groups by category following the category tree, uncategorized last', () => {
    const groups = groupTodos(visible, 'category', categories, TODAY);
    expect(groups.map((group) => group.key)).toEqual([
      'category:cours',
      'category:anglais',
      'category:sport',
      'category:none',
    ]);
    expect(ids(groups[3]?.todos ?? [])).toEqual(['loose', 'orphan']);
  });

  it('groups by due date bucket', () => {
    const groups = groupTodos(visible, 'dueDate', categories, TODAY);
    expect(groups.map((group) => group.key)).toEqual(['dueDate:overdue', 'dueDate:today', 'dueDate:none']);
  });

  it('groups by priority and sorts inside each group', () => {
    const groups = groupTodos(visible, 'priority', categories, TODAY);
    expect(groups.map((group) => group.key)).toEqual([
      'priority:mandatory',
      'priority:important',
      'priority:optional',
    ]);
    expect(ids(groups[1]?.todos ?? [])).toEqual(['read', 'loose', 'orphan']);
  });
});
