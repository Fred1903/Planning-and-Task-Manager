import { calendar } from './calendar';
import { categories } from './categories';
import { common } from './common';
import { day } from './day';
import { goals } from './goals';
import { google } from './google';
import { prayers } from './prayers';
import { recurrence } from './recurrence';
import { review } from './review';
import { sync } from './sync';
import { todos } from './todos';

export const fr = { ...common, calendar, categories, day, goals, google, prayers, recurrence, review, sync, todos } as const;
