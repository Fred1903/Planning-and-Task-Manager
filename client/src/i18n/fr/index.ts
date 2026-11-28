import { categories } from './categories';
import { common } from './common';
import { day } from './day';
import { todos } from './todos';

export const fr = { ...common, categories, day, todos } as const;
