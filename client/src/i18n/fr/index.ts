import { categories } from './categories';
import { common } from './common';
import { todos } from './todos';

export const fr = { ...common, categories, todos } as const;
