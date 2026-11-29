import { add } from './add';
import { calendar } from './calendar';
import { categories } from './categories';
import { common } from './common';
import { day } from './day';
import { duration } from './duration';
import { goals } from './goals';
import { google } from './google';
import { planner } from './planner';
import { prayers } from './prayers';
import { recurrence } from './recurrence';
import { review } from './review';
import { sync } from './sync';
import { todos } from './todos';

export const fr = { ...common, add, calendar, categories, day, duration, goals, google, planner, prayers, recurrence, review, sync, todos } as const;
