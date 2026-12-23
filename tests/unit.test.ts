import { describe, expect, test } from 'vitest';
import { spreadOut } from '../src/engine/annotations';
import { frameTime, Spring, staged } from '../src/engine/motion';
import { coilCurrents, torque } from '../src/exhibits/brushed-dc-motor/commutation';
import motor from '../src/exhibits/brushed-dc-motor/manifest';
import { cite, plain } from '../src/exhibits/cite';
import { exhibitSchema } from '../src/exhibits/schema';

describe('manifest schema', () => {
  const broken = (edit: (m: any) => void) => {
    const copy = structuredClone(motor) as any;
    edit(copy);
    const result = exhibitSchema.safeParse(copy);
    return result.success ? '' : result.error.message;
  };

  test('accepts a published manifest', () => expect(broken(() => {})).toBe(''));
  test.each([
    ['unknown parent', (m: any) => (m.components[1].parent = 'nowhere')],
    ['parent cycle', (m: any) => (m.components.find((c: any) => c.id === 'rotor').parent = 'windings')],
    ['component ids must be unique', (m: any) => (m.components[1].id = m.components[0].id)],
    ['bad relation', (m: any) => (m.components[0].relations[0].to = 'nowhere')],
    ['has no source', (m: any) => (m.overview.why += '[^nowhere]')],
    ['is never cited', (m: any) => (m.sources.spare = Object.values(m.sources)[0])],
    ['cutaway mode needs', (m: any) => delete m.cutaway],
    ['still has a TODO', (m: any) => (m.overview.why = 'TODO write this section properly')],
    ['Unrecognized key', (m: any) => (m.colour = 'red')],
  ])('rejects: %s', (message, edit) => expect(broken(edit)).toContain(message));
});

describe('spring', () => {
  test('settles without overshoot, and whatever the frame rate', () => {
    const ends = [1 / 144, 1 / 60, 1 / 7].map((dt) => {
      const s = new Spring(0, 0.6);
      s.target = 1;
      for (let t = 0; t < 0.59; t += dt) {
        s.step(dt);
        expect(s.value).toBeLessThanOrEqual(1);
      }
      for (let t = 0; t < 3; t += dt) s.step(dt);
      expect(s.resting()).toBe(true);
      return s.value;
    });
    expect(ends).toEqual([1, 1, 1]);
  });

  test('keeps its velocity when retargeted mid-flight', () => {
    const s = new Spring(0);
    s.target = 1;
    for (let i = 0; i < 6; i++) s.step(1 / 60);
    const { value, velocity } = s;
    s.target = 0;
    s.step(1e-6);
    expect(s.value).toBeCloseTo(value, 4);
    expect(s.velocity).toBeCloseTo(velocity, 2);
    expect(velocity).toBeGreaterThan(0);
  });

  test('a hitch is shortened, but a slow device keeps real time', () => {
    expect(frameTime(16, 16)).toBe(16);
    expect(frameTime(900, 16)).toBe(64);
    expect(frameTime(400, 420)).toBe(400);
  });

  test('stages start and stop exactly at their bounds', () => {
    expect(staged(0.2, [0.2, 0.7])).toBe(0);
    expect(staged(0.7, [0.2, 0.7])).toBe(1);
  });
});

test('labels never overlap, stay in order and stay in bounds', () => {
  const sizes = [40, 60, 30, 50];
  const out = spreadOut([100, 100, 104, 290], sizes, 0, 300);
  for (let i = 1; i < out.length; i++)
    expect(out[i] - out[i - 1]).toBeGreaterThanOrEqual((sizes[i] + sizes[i - 1]) / 2 - 1e-9);
  expect(out[0] - 20).toBeGreaterThanOrEqual(0);
  expect(out[3] + 25).toBeLessThanOrEqual(300);
});

test('the commutator always pushes the rotor the same way', () => {
  for (let deg = 0; deg < 360; deg += 0.5) {
    const theta = (deg * Math.PI) / 180;
    expect(torque(theta), `at ${deg} degrees`).toBeGreaterThan(0);
    // The windings form a closed loop.
    expect(coilCurrents(theta).reduce((a, b) => a + b)).toBeCloseTo(0);
  }
});

test('citations become numbered references', () => {
  expect(cite('Ink rolls.[^b] Done.', ['a', 'b'])).toEqual([
    { text: 'Ink rolls.' },
    { id: 'b', n: 2 },
    { text: ' Done.' },
  ]);
  expect(plain('Ink rolls.[^b]')).toBe('Ink rolls.');
});
