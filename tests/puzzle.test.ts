import { expect, test } from 'vitest';
import { lands, scatter } from '../src/engine/puzzle';

const whole = { x: 0, y: 0, w: 4, h: 2 };
const sizes = [
  { w: 4, h: 2 },
  { w: 1, h: 1 },
  { w: 0.1, h: 3 },
  { w: 2, h: 0.2 },
  { w: 0, h: 0 },
];

test('scattered pieces never touch each other or the outline they belong to', () => {
  for (const aspect of [0.4, 1, 2.5]) {
    const all = [whole, ...scatter(whole, sizes, aspect, 0.2)];
    for (const [i, a] of all.entries())
      for (const b of all.slice(i + 1))
        expect(
          Math.abs(a.x - b.x) > (a.w + b.w) / 2 || Math.abs(a.y - b.y) > (a.h + b.h) / 2,
          `${i} at ${aspect}`,
        ).toBe(true);
  }
});

test('pieces spread wider in a wide window than in a tall one', () => {
  const width = (aspect: number) => {
    const all = scatter(whole, sizes, aspect, 0.2);
    return Math.max(...all.map((r) => r.x + r.w / 2)) - Math.min(...all.map((r) => r.x - r.w / 2));
  };
  expect(width(2.5)).toBeGreaterThan(width(0.4));
});

test('a piece lands when it is close, or thrown that way, and not when thrown past', () => {
  expect(lands(10, 0, 0, 0, 30)).toBe(true);
  expect(lands(100, 0, 0, 0, 30)).toBe(false);
  expect(lands(100, 0, 1000, 0, 30)).toBe(true);
  expect(lands(100, 0, 4000, 0, 30)).toBe(false);
});
