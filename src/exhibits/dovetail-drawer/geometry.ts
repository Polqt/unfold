import * as THREE from 'three';
import {
  at,
  type ExhibitModel,
  Flow,
  grained,
  group,
  member,
  mesh,
  type PartMesh,
  spread,
  turned,
  type Vec3,
} from '../../engine/geometry';

// X runs from the back of the drawer to its front, Y is up and Z runs across it.
const HEIGHT = 1.5;
const FRONT = 1.68; // inner face of the front
const BACK = -1.8; // inner face of the back
const INNER = 1.2; // inner face of a side
const OUTER = 1.5;
const TAIL = 0.3; // how far the tails reach into the front, and the thickness of the back
const LAP = 0.12; // wood left in front of the tails
const GROOVE = { from: 0.2, to: 0.32, depth: 0.12 };
const SLOPE = 1 / 6;
/** Between touching boards, so that a cut through them shows two faces and not one flickering one. */
const HAIR = 0.004;

type Tail = [from: number, to: number];
export const FRONT_TAILS: Tail[] = [
  [0.13, 0.43],
  [0.6, 0.9],
  [1.07, 1.37],
];
export const BACK_TAILS: Tail[] = [
  [0.43, 0.79],
  [1.04, 1.4],
];
/** Below the back board, the side runs straight through so the bottom can slide in underneath. */
const STRIP: Tail = [0, 0.33];

type Row = { y: number; lean: number; kind: 'tail' | 'pin' | 'strip'; groove: boolean };

/** The heights at which something changes, and which way each edge leans as a tail widens. */
function rows(tails: Tail[], gap: number, strip?: Tail) {
  const edges = new Map<number, number>([
    [0, 0],
    [HEIGHT, 0],
    [GROOVE.from, 0],
    [GROOVE.to, 0],
  ]);
  for (const [lo, hi] of tails) edges.set(lo + gap, -1).set(hi - gap, 1);
  if (strip) edges.set(strip[1] - gap, 0);
  const ys = [...edges].sort((a, b) => a[0] - b[0]);
  const inside = ([lo, hi]: Tail, y: number) => y > lo && y < hi;
  const of = ys.slice(1).map(([y], i): Row => {
    const mid = (y + ys[i][0]) / 2;
    return {
      y: mid,
      lean: 0,
      kind: strip && inside(strip, mid) ? 'strip' : tails.some((t) => inside(t, mid)) ? 'tail' : 'pin',
      groove: mid > GROOVE.from && mid < GROOVE.to,
    };
  });
  return { ys, of };
}

/**
 * A board made of cells on an uneven grid, with only its outer faces drawn. Every cut in a drawer
 * is square to something apart from the slope of the tails, which is a lean given to whole rows.
 */
function board(
  xs: number[],
  heights: ReturnType<typeof rows>,
  zs: number[],
  solid: (x: number, row: Row, z: number) => boolean,
  root: number,
  along: 'x' | 'z',
  piece: number,
) {
  const { ys, of } = heights;
  const mid = (list: number[], i: number) => (list[i] + list[i + 1]) / 2;
  const filled = (i: number, j: number, k: number) =>
    i >= 0 &&
    j >= 0 &&
    k >= 0 &&
    i < xs.length - 1 &&
    j < of.length &&
    k < zs.length - 1 &&
    solid(mid(xs, i), of[j], mid(zs, k));
  const point = (i: number, j: number, k: number): Vec3 => {
    const reach = Math.min(Math.max((xs[i] - root) * Math.sign(root), 0), TAIL);
    return [xs[i], ys[j][0] + ys[j][1] * reach * SLOPE, zs[k]];
  };
  const position: number[] = [];
  const quad = (...c: [Vec3, Vec3, Vec3, Vec3]) => {
    for (const n of [0, 1, 2, 0, 2, 3]) position.push(...c[n]);
  };
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < of.length; j++)
      for (let k = 0; k < zs.length - 1; k++) {
        if (!filled(i, j, k)) continue;
        const p = (a: number, b: number, c: number) => point(i + a, j + b, k + c);
        if (!filled(i + 1, j, k)) quad(p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1));
        if (!filled(i - 1, j, k)) quad(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0));
        if (!filled(i, j + 1, k)) quad(p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), p(1, 1, 0));
        if (!filled(i, j - 1, k)) quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1));
        if (!filled(i, j, k + 1)) quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1));
        if (!filled(i, j, k - 1)) quad(p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0));
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.computeVertexNormals();
  return mesh(grained(g, along, piece));
}

const tailRows = rows(FRONT_TAILS, HAIR);
const pinRows = rows(FRONT_TAILS, 0);
const backTailRows = rows(BACK_TAILS, HAIR, STRIP);
const backPinRows = rows(BACK_TAILS, 0, [STRIP[0], STRIP[1] + HAIR]);

/** Both sides of the drawer from one description: `side` is +1 or -1 in Z. */
const both = (make: (zs: number[], side: number) => PartMesh) =>
  [1, -1].map((side) => {
    const zs = [INNER, INNER + GROOVE.depth, OUTER].map((z) => z * side);
    const m = make(side > 0 ? zs : zs.reverse(), side);
    return spread(m, 0, 0, side * 1.25);
  });
const ungrooved = (row: Row, z: number) => !row.groove || Math.abs(z) > INNER + GROOVE.depth;

/** Out, a pause, and back in: 0 shut, 1 open. */
function opening(phase: number) {
  const t = (((phase / 7) % 1) + 1) % 1;
  const ease = (a: number, b: number) => THREE.MathUtils.smootherstep(t, a, b);
  return ease(0.06, 0.44) - ease(0.56, 0.94);
}

export default function build(): ExhibitModel {
  const sides = both((zs, side) =>
    board([BACK, FRONT], tailRows, zs, (_, row, z) => ungrooved(row, z), FRONT, 'x', side),
  );
  const blindTails = both((zs, side) =>
    board(
      [FRONT + HAIR, FRONT + TAIL - HAIR],
      tailRows,
      zs,
      (_, row, z) => row.kind === 'tail' && ungrooved(row, z),
      FRONT,
      'x',
      side,
    ),
  );
  const throughTails = both((zs, side) =>
    board(
      [BACK - TAIL, BACK - HAIR],
      backTailRows,
      zs,
      (_, row, z) => row.kind !== 'pin' && ungrooved(row, z),
      BACK,
      'x',
      side,
    ),
  );

  const ACROSS = [-INNER + HAIR, INNER - HAIR];
  const frontBoard = board(
    [FRONT + HAIR, FRONT + GROOVE.depth, FRONT + TAIL + LAP],
    pinRows,
    ACROSS,
    (x, row) => !row.groove || x > FRONT + GROOVE.depth,
    FRONT,
    'z',
    5,
  );
  const ends = (make: (zs: number[]) => PartMesh) => [make([INNER, OUTER]), make([-OUTER, -INNER])];
  const frontPins = ends((zs) =>
    board(
      [FRONT + HAIR, FRONT + TAIL, FRONT + TAIL + LAP],
      pinRows,
      zs,
      (x, row) => row.kind !== 'tail' || x > FRONT + TAIL,
      FRONT,
      'z',
      5,
    ),
  );
  const backBoard = board(
    [BACK - TAIL, BACK - HAIR],
    backPinRows,
    ACROSS,
    (_, row) => row.kind !== 'strip',
    BACK,
    'z',
    9,
  );
  const backPins = ends((zs) =>
    board([BACK - TAIL, BACK - HAIR], backPinRows, zs, (_, row) => row.kind === 'pin', BACK, 'z', 9),
  );

  const panelY = (GROOVE.from + GROOVE.to) / 2;
  const panelX = [BACK - TAIL, FRONT + GROOVE.depth - 0.03];
  const panelZ = INNER + GROOVE.depth - 0.03;
  // Grain runs from side to side, so the panel swells towards the open back and not into the sides.
  const bottom = group(
    member(
      [(panelX[0] + panelX[1]) / 2, panelY, -panelZ],
      [(panelX[0] + panelX[1]) / 2, panelY, panelZ],
      panelX[1] - panelX[0],
      GROOVE.to - GROOVE.from - 0.012,
    ),
  );

  const FACE = FRONT + TAIL + LAP;
  const knobProfile: [number, number][] = [
    [FACE + HAIR, 0],
    [FACE + HAIR, 0.13],
    [FACE + 0.05, 0.125],
    [FACE + 0.1, 0.085],
    [FACE + 0.17, 0.08],
    [FACE + 0.23, 0.13],
    [FACE + 0.29, 0.19],
    [FACE + 0.35, 0.205],
    [FACE + 0.4, 0.18],
    [FACE + 0.44, 0.11],
    [FACE + 0.455, 0],
  ];
  const knob = turned(knobProfile);
  grained(knob.geometry, 'x', 3);
  const KNOB_Y = 0.75;

  const rail = (z: number, y: number, width: number, depth: number) =>
    member([BACK - 0.45, y, z], [FRONT + 0.1, y, z], width, depth);
  const runners = group(
    ...[1, -1].flatMap((s) => [rail(s * 1.45, -0.13, 0.62, 0.24), rail(s * 1.64, 0.105, 0.24, 0.215)]),
  );

  /** How far the drawer opens. The back stays on the runners. */
  const TRAVEL = 1.7;
  // The stage places each part, so the sliding happens one level down, in a group of our own.
  const slides = {
    front: group(frontBoard),
    'front-pins': group(...frontPins),
    sides: group(...sides),
    'blind-tails': group(...blindTails),
    back: group(backBoard),
    'back-pins': group(...backPins),
    'through-tails': group(...throughTails),
    bottom,
    knob: group(at(knob, 0, KNOB_Y, 0)),
  };

  // The pull, drawn at the height where the cut opens the joint: knob, front, tail, side.
  const LEVEL = 0.79;
  const pulls = [1, -1].map(
    (s) =>
      new Flow(
        [
          [FACE + 0.75, LEVEL, 0],
          [FACE - 0.1, LEVEL, s * 0.04],
          [FACE - 0.2, LEVEL, s * 0.35],
          [FACE - 0.21, LEVEL, s * 0.95],
          [FACE - 0.28, LEVEL, s * 1.3],
          [FACE - 0.6, LEVEL, s * 1.35],
          [BACK, LEVEL, s * 1.35],
        ],
        22,
        0.026,
        'paint-red',
      ),
  );
  const force = group(...pulls);

  return {
    parts: {
      ...Object.fromEntries(Object.entries(slides).map(([id, slide]) => [id, group(slide)])),
      runners,
    },
    motion: {
      show: [...Object.keys(slides), 'runners'],
      frame: new THREE.Box3(new THREE.Vector3(-2.3, -0.25, -1.76), new THREE.Vector3(3.6, 1.5, 1.76)),
      extras: force,
      cutaway: true,
      tick(phase, _, amount) {
        const open = opening(phase);
        const x = open * TRAVEL * amount;
        for (const slide of Object.values(slides)) slide.position.x = x;
        force.position.x = x;
        // Tied to the travel, so pushing the drawer shut runs the force the other way.
        for (const p of pulls) p.run(open * 0.9);
        if (open < 0.01) return 'Shut';
        if (open > 0.99) return 'Open: the back is still on the runners';
        return (phase / 7) % 1 < 0.5
          ? 'Pulling: the pins drag the tails'
          : 'Pushing: the front bears on the sides';
      },
    },
  };
}
