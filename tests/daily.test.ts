import { describe, expect, test } from 'vitest';
import { clock, type Day, dayNumber, finish, message, puzzleFor, read, streakOn } from '../src/daily/daily';
import { order } from '../src/daily/order';
import { expandAll } from '../src/things/expand';

describe('the order of the puzzles', () => {
  const all = new Map(expandAll().map((o) => [o.slug, o]));

  test('every puzzle is a light model with 6 to 10 loose pieces', () => {
    for (const slug of order) {
      const loose = all.get(slug)?.components.filter((c) => !c.parent).length;
      expect(loose, slug).toBeGreaterThanOrEqual(6);
      expect(loose, slug).toBeLessThanOrEqual(10);
    }
  });
  test('no puzzle comes twice before all had their day', () => {
    expect(new Set(order).size).toBe(order.length);
    expect(order.length).toBeGreaterThan(100);
  });
});

describe('the day', () => {
  test('the first day is 1 January 2027, by the clock of the player', () => {
    expect(dayNumber(new Date(2027, 0, 1, 0, 0))).toBe(1);
    expect(dayNumber(new Date(2027, 0, 1, 23, 59))).toBe(1);
    expect(dayNumber(new Date(2027, 0, 2, 0, 0))).toBe(2);
    expect(dayNumber(new Date(2028, 0, 1, 12))).toBe(366);
  });
  test('a clock set to the past still gets a puzzle', () => expect(dayNumber(new Date(2020, 5, 1))).toBe(1));
  test('the order starts again after its last puzzle', () => {
    expect(puzzleFor(1)).toBe(order[0]);
    expect(puzzleFor(order.length)).toBe(order[order.length - 1]);
    expect(puzzleFor(order.length + 1)).toBe(order[0]);
  });
});

describe('the result', () => {
  test('the first finish of the day counts, a replay does not', () => {
    const first = finish(undefined, 5, 83);
    expect(first).toEqual({ day: 5, seconds: 83, streak: 1 });
    expect(finish(first, 5, 20)).toEqual(first);
  });
  test('help leaves no time but keeps the streak', () =>
    expect(finish({ day: 4, seconds: 9, streak: 3 }, 5, undefined)).toEqual({
      day: 5,
      seconds: undefined,
      streak: 4,
    }));
  test('a day without a finish ends the streak', () => {
    const saved: Day = { day: 4, seconds: 9, streak: 3 };
    expect(finish(saved, 6, 10).streak).toBe(1);
    expect([4, 5, 6].map((day) => streakOn(saved, day))).toEqual([3, 3, 0]);
    expect(streakOn(undefined, 4)).toBe(0);
  });
  test('a saved result is read back, and anything else is ignored', () => {
    const saved: Day = { day: 4, seconds: 9, streak: 3 };
    expect(read(JSON.stringify(saved))).toEqual(saved);
    expect(read('{"day":4,"streak":3}')).toEqual({ day: 4, streak: 3 });
    for (const bad of [null, '', 'x', 'null', '7', '{}', '{"day":"4","streak":1}', '{"day":4,"streak":0}'])
      expect(read(bad), String(bad)).toBeUndefined();
    expect(read('{"day":4,"streak":3,"seconds":"<b>"}')).toBeUndefined();
  });
});

describe('what is shared', () => {
  test('time is written in minutes and seconds', () =>
    expect([5, 83, 600].map(clock)).toEqual(['0:05', '1:23', '10:00']));
  test('number, time and streak, without the name of the object', () =>
    expect(message({ day: 12, seconds: 83, streak: 4 })).toBe(
      'Unfold puzzle No. 12\nBack together in 1:23\nStreak: 4 days',
    ));
  test('with help shows no time', () =>
    expect(message({ day: 1, streak: 1 })).toBe(
      'Unfold puzzle No. 1\nBack together, with help\nStreak: 1 day',
    ));
});
