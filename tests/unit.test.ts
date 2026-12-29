import * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import { project, rubberband, settle } from '../src/components/physics';
import { inRows, spreadOut } from '../src/engine/annotations';
import { blades, Flow, turned } from '../src/engine/geometry';
import { frameTime, resist, Spring, staged } from '../src/engine/motion';
import { carve, ellipsoid, sculpted } from '../src/engine/sculpt';
import { coilCurrents, torque } from '../src/exhibits/brushed-dc-motor/commutation';
import motor from '../src/exhibits/brushed-dc-motor/manifest';
import { cite, plain } from '../src/exhibits/cite';
import drawer from '../src/exhibits/dovetail-drawer/geometry';
import { exhibitSchema } from '../src/exhibits/schema';
import { drop } from '../src/exhibits/suspension-bridge/geometry';
import { things } from '../src/things';
import { expand } from '../src/things/expand';
import { model } from '../src/things/kit';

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
    ['from the front', (m: any) => ([m.cutaway.from, m.cutaway.to] = [m.cutaway.to, m.cutaway.from])],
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

test('a thrown object lands where it was heading, whatever the frame rate', () => {
  for (const frame of [1 / 120, 1 / 60, 0.032]) {
    const axis = { at: 0, speed: 1500, target: 400 };
    let seconds = 0;
    while (!settle(axis, frame)) {
      seconds += frame;
      expect(Math.abs(axis.at)).toBeLessThan(480);
      expect(seconds).toBeLessThan(2);
    }
    expect(axis).toEqual({ at: 400, speed: 0, target: 400 });
  }
  expect(project(0)).toBe(0);
  expect(project(-1000)).toBeCloseTo(-project(1000));
  // Past an edge it follows less and less, and never farther than the room there is.
  expect(rubberband(50, 500)).toBeLessThan(50);
  expect(rubberband(1e6, 500)).toBeLessThan(500);
});

test('labels never overlap, stay in order and stay in bounds', () => {
  const sizes = [40, 60, 30, 50];
  const out = spreadOut([100, 100, 104, 290], sizes, 0, 300);
  for (let i = 1; i < out.length; i++)
    expect(out[i] - out[i - 1]).toBeGreaterThanOrEqual((sizes[i] + sizes[i - 1]) / 2 - 1e-9);
  expect(out[0] - 20).toBeGreaterThanOrEqual(0);
  expect(out[3] + 25).toBeLessThanOrEqual(300);
});

test('more labels than two rows hold still all fit, without touching', () => {
  const area = { left: 60, right: 988, top: 100, bottom: 700 };
  const widths = Array.from({ length: 23 }, (_, i) => 70 + ((i * 37) % 90));
  const labels = widths.map((_, i) => ({ id: `${i}`, x: 500 + ((i * 53) % 400), y: 300 + ((i * 29) % 200) }));
  const placed = inRows(labels, widths, area, [250, 550]);
  expect(placed).toHaveLength(23);
  const box = placed.map((p) => ({ x: p.lx, y: p.ly, w: widths[Number(p.id)] }));
  for (const [i, a] of box.entries()) {
    expect(a.x - a.w / 2).toBeGreaterThanOrEqual(area.left);
    expect(a.x + a.w / 2).toBeLessThanOrEqual(area.right);
    expect(a.y).toBeGreaterThanOrEqual(area.top);
    expect(a.y).toBeLessThanOrEqual(area.bottom);
    for (const b of box.slice(i + 1))
      expect(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= 21).toBe(true);
  }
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

test('a spring let go of at speed slows to a stop without turning back', () => {
  const s = new Spring(0, 0.14);
  s.velocity = 4;
  s.coast(1.3);
  let last = 0;
  for (let i = 0; i < 240; i++) {
    s.step(1 / 60);
    expect(s.value).toBeGreaterThanOrEqual(last - 1e-9);
    last = s.value;
  }
  expect(last).toBeCloseTo((4 * 1.3) / 6.64, 3);
  s.velocity = 40;
  s.coast(1.3, -1, 1);
  expect(s.target).toBe(1);
});

test('resistance grows past a limit, stops, and never fights the way back', () => {
  let v = 1;
  for (let i = 0; i < 200; i++) v = resist(v, 0.05, -1, 1, 0.5);
  expect(v).toBeGreaterThan(1.2);
  expect(v).toBeLessThanOrEqual(1.5);
  expect(resist(v, -0.1, -1, 1, 0.5)).toBeCloseTo(v - 0.1);
});

/** Signed volume, and directed edges by position, of an indexed geometry. */
function solid(g: THREE.BufferGeometry) {
  const p = g.getAttribute('position');
  const index = [...(g.index?.array ?? Array(p.count).keys())];
  const at = (v: number) => [p.getX(v), p.getY(v), p.getZ(v)].map((n) => Math.round(n * 1e4) + 0).join();
  const edges = new Map<string, number>();
  let volume = 0;
  for (let i = 0; i < index.length; i += 3) {
    const t = index.slice(i, i + 3);
    const names = t.map(at);
    // Triangles that collapse to a line at an axis or a sharp edge enclose nothing.
    if (new Set(names).size < 3) continue;
    for (let k = 0; k < 3; k++) {
      const edge = `${names[k]}/${names[(k + 1) % 3]}`;
      edges.set(edge, (edges.get(edge) ?? 0) + 1);
    }
    const [a, b, c] = t.map((v) => [p.getX(v), p.getY(v), p.getZ(v)]);
    volume +=
      (a[0] * (b[1] * c[2] - b[2] * c[1]) +
        a[1] * (b[2] * c[0] - b[0] * c[2]) +
        a[2] * (b[0] * c[1] - b[1] * c[0])) /
      6;
  }
  return { edges, volume };
}

test('sculpted solids are closed, face outward and have the right volume', async () => {
  const ball = ellipsoid([0, 0, 0], [1, 1, 1]);
  const hollow = ellipsoid([0, 0, 0], [0.6, 0.6, 0.6]);
  const { geometry: g } = await sculpted(
    (x, y, z) => carve(ball(x, y, z), hollow(x, y, z), 0.01),
    [-1.2, -1.2, -1.2],
    [1.2, 1.2, 1.2],
    0.08,
  );
  const { edges, volume } = solid(g);
  for (const key of edges.keys()) expect(edges.has(key.split('/').reverse().join('/'))).toBe(true);
  expect(volume).toBeCloseTo((4 / 3) * Math.PI * (1 - 0.216), 1);
});

test('turned curves shade smoothly and corners stay sharp', () => {
  const arc = Array.from({ length: 13 }, (_, i): [number, number] => {
    const a = (i / 12) * Math.PI;
    return [-Math.cos(a), Math.sin(a)];
  });
  const n = turned(arc, undefined, 8).geometry.getAttribute('normal');
  const p = turned(arc, undefined, 8).geometry.getAttribute('position');
  for (let i = 0; i < n.count; i++) {
    const dot = n.getX(i) * p.getX(i) + n.getY(i) * p.getY(i) + n.getZ(i) * p.getZ(i);
    if (Math.abs(p.getX(i)) < 0.9) expect(dot).toBeGreaterThan(0.99);
  }
});

test('flow beads stay on their line and vanish at its ends', () => {
  const flow = new Flow(
    [
      [0, 0, 0],
      [1, 0, 0],
      [2, 0, 0],
    ],
    4,
    0.1,
    'ink',
  );
  flow.run(0.1);
  const x = [0, 1, 2, 3].map((i) => flow.instanceMatrix.array[i * 16 + 12]);
  expect(x[0]).toBeCloseTo(0.2, 1);
  expect(x[3]).toBeCloseTo(1.7, 1);
});

test('part-turned shells and blades are closed and face outward', () => {
  const half = solid(
    turned(
      [
        [0, 1],
        [2, 1],
        [2, 1.5],
        [0, 1.5],
      ],
      undefined,
      96,
      [-Math.PI / 2, Math.PI / 2],
    ).geometry,
  );
  expect(half.volume).toBeCloseTo(Math.PI * (2.25 - 1), 1);
  const top = turned(
    [
      [0, 1],
      [1, 1],
      [1, 2],
      [0, 2],
    ],
    undefined,
    8,
    [-1, 1],
  ).geometry;
  top.computeBoundingBox();
  expect(top.boundingBox?.min.y).toBeGreaterThan(0.5);

  const row = solid(
    blades(5, 0, 1, 2, () => ({ chord: 0.3, stagger: 0.6, thickness: 0.1, camber: 0.05 })).geometry,
  );
  // A parabolic section fills two thirds of its chord times thickness.
  const area = (2 / 3) * 0.3 * 0.03;
  expect(row.volume).toBeGreaterThan(5 * area * 0.85);
  expect(row.volume).toBeLessThan(5 * area * 1.05);
  for (const { edges } of [half, row])
    for (const key of edges.keys()) expect(edges.has(key.split('/').reverse().join('/'))).toBe(true);
});

test('a suspension bridge dips under a truck and rises elsewhere, because its cable does not stretch', () => {
  for (const [a, lo, hi] of [
    [-3.2, -5, 5],
    [0, -5, 5],
    [4.6, -5, 5],
    [7, 5, 9.4],
  ] as const) {
    let area = 0;
    let size = 0;
    for (let x = lo; x < hi; x += 0.001) {
      area += drop(x, a) * 0.001;
      size += Math.abs(drop(x, a)) * 0.001;
    }
    expect(drop(a, a)).toBeGreaterThan(0);
    expect(Math.abs(area)).toBeLessThan(size * 0.01);
  }
  expect(drop(7, 0)).toBe(0);
});

test('pins and tails fill the corners of the drawer without overlapping', () => {
  const { parts } = drawer();
  const volume = (...ids: string[]) => {
    let sum = 0;
    for (const id of ids)
      parts[id].traverse((o) => {
        if (o instanceof THREE.Mesh) sum += solid(o.geometry).volume;
      });
    return sum;
  };
  // Two corners each. The groove for the bottom runs through a tail and stays empty;
  // everything else that is missing is hairline gaps between the boards.
  const groove = 0.12 * 0.12 * 0.292;
  const front = (volume('front-pins', 'blind-tails') / 2 + groove) / (0.42 * 0.3 * 1.5);
  const back = (volume('back-pins', 'through-tails') / 2 + groove) / (0.3 * 0.3 * 1.5);
  for (const filled of [front, back]) {
    expect(filled).toBeGreaterThan(0.96);
    expect(filled).toBeLessThan(1);
  }
});

describe('light models', () => {
  const boxes = (thing: (typeof things)[number]) =>
    Object.values(model(thing).parts).map((o) => new THREE.Box3().setFromObject(o));

  test.each(things.map((t) => [t.slug, t] as const))('%s comes apart cleanly and can be cut', (_, thing) => {
    const shown = expand(thing, 'any');
    const closed = boxes(thing);
    const axis = thing.axis ?? 'y';

    // Along its line, each part ends up clear of the one before it. Parts sent elsewhere by hand are exempt.
    let edge = -Infinity;
    shown.components.forEach((c, i) => {
      if (thing.parts[i].to) return;
      const shift = c.explode['xyz'.indexOf(axis)];
      expect(closed[i].min[axis] + shift, c.id).toBeGreaterThan(edge);
      edge = closed[i].max[axis] + shift;
    });

    // The last part laid down leaves first, and all of them arrive.
    const starts = shown.components.map((c) => c.stage[0]);
    expect(starts).toEqual(starts.toSorted((a, b) => b - a));
    for (const c of shown.components) expect(c.stage[1]).toBeLessThanOrEqual(1);

    // The label points at the part, not past it.
    shown.components.forEach((c, i) => {
      expect(closed[i].distanceToPoint(new THREE.Vector3(...c.anchor)), c.id).toBeLessThan(0.002);
    });

    // The slider starts with the plane inside the object and can take it right out.
    const { normal, from, initial } = shown.cutaway!;
    const whole = closed.reduce((all, b) => all.union(b), new THREE.Box3());
    const plane = (at: number) => new THREE.Plane(new THREE.Vector3(...normal), -at);
    expect(plane(initial).intersectsBox(whole)).toBe(true);
    expect(plane(from + 0.002).intersectsBox(whole)).toBe(false);
  });
});
