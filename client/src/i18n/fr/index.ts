import { calendar } from './calendar';
import { categories } from './categories';
import { common } from './common';
import { day } from './day';
import { recurrence } from './recurrence';
import { todos } from './todos';

export const fr = { ...common, calendar, categories, day, recurrence, todos } as const;
