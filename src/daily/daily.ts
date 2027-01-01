import { order } from './order';

/** What the device keeps: the last finished day. No seconds means that it was finished with help. */
export interface Day {
  day: number;
  seconds?: number;
  streak: number;
}

const FIRST = Date.UTC(2027, 0, 1);

/** Day 1 is 1 January 2027. The day changes at midnight where the player is. */
export const dayNumber = (now: Date) =>
  Math.max(1, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - FIRST) / 864e5) + 1);

export const puzzleFor = (day: number) => order[(day - 1) % order.length];

/** The first finish of a day counts. Finishing with help keeps the streak. */
export const finish = (saved: Day | undefined, day: number, seconds: number | undefined): Day =>
  saved && saved.day >= day ? saved : { day, seconds, streak: saved?.day === day - 1 ? saved.streak + 1 : 1 };

/** The streak to show on a day: yesterday's still stands until today is over. */
export const streakOn = (saved: Day | undefined, day: number) =>
  saved && saved.day >= day - 1 ? saved.streak : 0;

const KEY = 'unfold:daily';
const counts = (n: unknown) => Number.isInteger(n) && (n as number) > 0;

/** Storage belongs to the visitor, so what comes back may be anything. */
export function read(text: string | null): Day | undefined {
  try {
    const { day, seconds, streak } = JSON.parse(text ?? '');
    if (
      counts(day) &&
      counts(streak) &&
      (seconds === undefined || (Number.isInteger(seconds) && seconds >= 0))
    )
      return { day, seconds, streak };
  } catch {}
}

/** Storage can be switched off. Then the puzzle still works, without a streak. */
export function load() {
  try {
    return read(localStorage.getItem(KEY));
  } catch {}
}

export function save(result: Day) {
  try {
    localStorage.setItem(KEY, JSON.stringify(result));
  } catch {}
}

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

/** The text people send. It never names the object, so it spoils nothing. */
export const message = ({ day, seconds, streak }: Day) =>
  `Unfold puzzle No. ${day}\nBack together${seconds === undefined ? ', with help' : ` in ${clock(seconds)}`}\nStreak: ${days(streak)}`;
