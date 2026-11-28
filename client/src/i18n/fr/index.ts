import { calendar } from './calendar';
import { categories } from './categories';
import { common } from './common';
import { day } from './day';
import { goals } from './goals';
import { recurrence } from './recurrence';
import { review } from './review';
import { todos } from './todos';

export const fr = { ...common, calendar, categories, day, goals, recurrence, review, todos } as const;
