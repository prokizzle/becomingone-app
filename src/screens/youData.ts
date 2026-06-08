import type { IconName } from '../theme/iconNames';

export interface DayCell {
  done: boolean;
  today: boolean;
  future: boolean;
}

export interface Stat {
  value: string;
  label: string;
  icon: IconName;
}

export interface Reflection {
  id: string;
  weekday: string;
  body: string;
}

export const STATS: ReadonlyArray<Stat> = [
  { value: '12', label: 'day streak', icon: 'flame' },
  { value: '54', label: 'min / week', icon: 'clock' },
  { value: '4', label: 'parts met', icon: 'parts' },
];

export const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const TOTAL_WEEKS = 5;
const DAYS_PER_WEEK = 7;
const DONE_INDICES = new Set([
  0, 1, 2, 5, 7, 8, 9, 11, 14, 15, 16, 18, 19, 21, 22, 23, 25, 28, 30, 31, 32,
]);
const TODAY_INDEX = 32;

export function buildCalendar(): ReadonlyArray<ReadonlyArray<DayCell>> {
  return Array.from({ length: TOTAL_WEEKS }).map((_, wi) =>
    Array.from({ length: DAYS_PER_WEEK }).map((_, di) => {
      const idx = wi * DAYS_PER_WEEK + di;
      return {
        done: DONE_INDICES.has(idx),
        today: idx === TODAY_INDEX,
        future: idx > TODAY_INDEX,
      };
    }),
  );
}

export const RECENT_REFLECTIONS: ReadonlyArray<Reflection> = [
  { id: 'tue', weekday: 'Tue', body: 'Settled, and a little tender' },
  { id: 'mon', weekday: 'Mon', body: 'Foggy at first, then clearer' },
  { id: 'sat', weekday: 'Sat', body: 'Tired — kept it short' },
];
