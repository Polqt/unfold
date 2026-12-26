import * as THREE from 'three';
import { at, box, type ExhibitModel, group, member, merged, mesh, spread } from '../../engine/geometry';

// Metres. X runs along the ridge, Y is up, the ground is y = 0.
const L = 2.9;
const W = 2;
const SILL = 0.5;
const FLOOR = SILL + 0.2;
const PLATE = 2.9;
const TIE = PLATE + 0.2;
const RIDGE = 5.35;
const BAYS = [-L, 0, L];
const RAFTERS = Array.from({ length: 7 }, (_, i) => -L + (i * 2 * L) / 6);

/** Deterministic variation, so masonry and shingles look laid by hand but never change. */
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

type V = [number, number, number];

/** A wall as a local frame: `u` runs along it, `out` points away from the house. */
const WALLS = [
  { name: 'front', at: (u: number, y: number, d = 0): V => [u, y, W + d], span: L, out: [0, 0, 1] },
  { name: 'back', at: (u: number, y: number, d = 0): V => [u, y, -W - d], span: L, out: [0, 0, -1] },
  { name: 'left', at: (u: number, y: number, d = 0): V => [-L - d, y, u], span: W, out: [-1, 0, 0] },
  { name: 'right', at: (u: number, y: number, d = 0): V => [L + d, y, u], span: W, out: [1, 0, 0] },
] as const;

/** Openings: [from, to, bottom, top] along each wall. The door is on the front. */
const OPENINGS: Record<string, [number, number, number, number][]> = {
  front: [
    [-1.95, -1.0, FLOOR, 2.6],
    [1.0, 1.95, 1.5, 2.45],
  ],
  back: [[-0.95, -0.1, 1.5, 2.45]],
  left: [],
  right: [[-0.5, 0.5, 1.5, 2.45]],
};

const STUDS: Record<string, number[]> = {
  front: [-1.95, -1.0, 1.0, 1.95],
  back: [-1.95, -0.95, 0.95, 1.95],
  left: [-0.7, 0.7],
  right: [-0.5, 0.5],
};

function foundation() {
  const stones: THREE.Mesh[] = [];
  let n = 1;
  for (const w of WALLS) {
    const long = w.span === L;
    const end = long ? w.span + 0.24 : w.span - 0.16;
    for (let row = 0; row < 3; row++) {
      let u = -end;
      while (u < end - 0.01) {
        const len = Math.min(0.34 + rnd(n++) * 0.42, end - u);
        const width = end - u - len < 0.16 ? end - u : len;
        const [x, y, z] = w.at(u + width / 2, SILL * ((row + 0.5) / 3));
        const deep = 0.4 + rnd(n++) * 0.05;
        const s = box(long ? width - 0.018 : deep, SILL / 3 - 0.016, long ? deep : width - 0.018);
        stones.push(at(s, x, y, z));
        u += width;
      }
    }
  }
  return merged(stones);
}

const sills = () =>
  merged(
    WALLS.map((w) => {
      const end = w.span === L ? L + 0.11 : W - 0.11;
      return member(w.at(-end, SILL + 0.1), w.at(end, SILL + 0.1), 0.22, 0.2);
    }),
  );

const posts = () =>
  merged(BAYS.flatMap((x) => [W, -W].map((z) => member([x, FLOOR, z], [x, PLATE, z], 0.2, 0.2))));

const plates = () =>
  merged([W, -W].map((z) => member([-L - 0.2, PLATE + 0.1, z], [L + 0.2, PLATE + 0.1, z], 0.2, 0.2)));

const ties = () =>
  merged(BAYS.map((x) => member([x, TIE + 0.1, -W - 0.06], [x, TIE + 0.1, W + 0.06], 0.2, 0.22)));

function braces() {
  const out: THREE.Mesh[] = [];
  for (const z of [W, -W]) {
    for (const [x, dir] of [
      [-L, 1],
      [0, -1],
      [0, 1],
      [L, -1],
    ]) {
      out.push(member([x + dir * 0.06, 2.12, z], [x + dir * 0.82, 2.94, z], 0.1, 0.16));
    }
  }
  for (const x of BAYS) {
    for (const s of [1, -1])
      out.push(member([x, 2.3, s * (W - 0.06)], [x, TIE + 0.02, s * (W - 0.8)], 0.1, 0.16));
  }
  return merged(out);
}

function studs() {
  const out: THREE.Mesh[] = [];
  for (const w of WALLS) {
    // End walls carry a girt under the tie beam, because the wall plate only runs along the sides.
    const top = w.span === L ? PLATE : TIE;
    for (const u of STUDS[w.name]) out.push(member(w.at(u, FLOOR), w.at(u, top), 0.13, 0.15));
    for (const [a, b, lo, hi] of OPENINGS[w.name]) {
      for (const y of lo > FLOOR ? [lo, hi] : [hi]) out.push(member(w.at(a, y), w.at(b, y), 0.13, 0.12));
    }
    if (w.span === W) {
      for (const [a, b] of [
        [-W, STUDS[w.name][0]],
        [STUDS[w.name][1], W],
      ])
        out.push(member(w.at(a, 1.7), w.at(b, 1.7), 0.12, 0.12));
    }
  }
  return merged(out);
}

function pegs() {
  const out: THREE.Mesh[] = [];
  const peg = (p: V, axis: 'x' | 'z') => {
    const g = new THREE.CylinderGeometry(0.02, 0.016, 0.3, 10);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    else g.rotateZ(Math.PI / 2);
    out.push(at(mesh(g), ...p));
  };
  for (const x of BAYS) {
    for (const s of [1, -1]) {
      for (const dx of [-0.045, 0.045]) {
        peg([x + dx, FLOOR + 0.07, s * W], 'z');
        peg([x + dx, PLATE - 0.07, s * W], 'z');
      }
      peg([x + (x > 0 ? -0.1 : 0.1), 2.2, s * W], 'z');
    }
  }
  for (const w of WALLS.slice(0, 2)) {
    for (const u of STUDS[w.name]) {
      peg(w.at(u, FLOOR + 0.06), 'z');
      peg(w.at(u, PLATE - 0.06), 'z');
    }
  }
  // Pegs draw outwards, away from the frame.
  return group(
    ...[1, -1].map((side) =>
      spread(merged(out.filter((m) => Math.sign(m.position.z) === side)), 0, 0, side * 0.5),
    ),
  );
}

const joists = () =>
  merged(
    Array.from({ length: 9 }, (_, i) => {
      const x = -L + 0.45 + (i * (2 * L - 0.9)) / 8;
      return member([x, SILL + 0.09, -W + 0.11], [x, SILL + 0.09, W - 0.11], 0.1, 0.17);
    }),
  );

const boards = () => {
  const n = 18;
  const w = (2 * (W - 0.12)) / n;
  return merged(
    Array.from({ length: n }, (_, i) =>
      at(box(2 * L - 0.24, 0.035, w - 0.012), 0, FLOOR - 0.005, -W + 0.12 + (i + 0.5) * w),
    ),
  );
};

// Roof slope: from the wall plate up to the ridge, with the eaves carried past the wall.
const SLOPE = new THREE.Vector2(W, RIDGE - TIE - 0.12);
const LENGTH = SLOPE.length();
const ANGLE = Math.atan2(SLOPE.y, SLOPE.x);
/** A point on one roof slope: `s` metres down from the ridge, lifted `h` off the rafter's centre line. */
const slope = (x: number, s: number, side: number, h = 0): V => [
  x,
  RIDGE - Math.sin(ANGLE) * s + Math.cos(ANGLE) * h,
  side * (Math.cos(ANGLE) * s + Math.sin(ANGLE) * h),
];
const EAVE = LENGTH + 0.42;

const rafters = () =>
  merged(
    RAFTERS.flatMap((x) => [1, -1].map((s) => member(slope(x, 0.02, s), slope(x, EAVE, s), 0.11, 0.15))),
  );

const collars = () =>
  merged(
    RAFTERS.map((x) => {
      const y = RIDGE - 0.95;
      const z = ((RIDGE - y) / SLOPE.y) * W;
      return member([x, y, -z], [x, y, z], 0.08, 0.13);
    }),
  );

const battens = () =>
  group(
    ...[1, -1].map((side) =>
      spread(
        merged(
          Array.from({ length: 11 }, (_, i) => {
            const m = box(2 * L + 0.7, 0.035, 0.06);
            m.position.set(...slope(0, 0.12 + (i * (EAVE - 0.2)) / 10, side, 0.095));
            m.rotation.x = side * ANGLE;
            return m;
          }),
        ),
        0,
        0.25,
        side * 0.5,
      ),
    ),
  );

function shingles() {
  const courses = 13;
  const pitch = EAVE / courses;
  const half = L + 0.42;
  let n = 500;
  return group(
    ...[1, -1].map((side) => {
      const out: THREE.Mesh[] = [];
      for (let c = 0; c < courses; c++) {
        let x = -half;
        while (x < half - 0.01) {
          let w = 0.17 + rnd(n++) * 0.15;
          if (half - x - w < 0.12) w = half - x;
          const m = box(w - 0.008, 0.028, pitch * 1.42);
          const drop = (rnd(n++) - 0.5) * 0.02;
          m.position.set(...slope(x + w / 2, (c + 0.62) * pitch + drop, side, 0.135));
          // Each course tilts to ride over the one below it.
          m.rotation.x = side * (ANGLE - 0.075);
          out.push(m);
          x += w;
        }
      }
      return spread(merged(out), 0, 0.5, side * 1.05);
    }),
  );
}

/** Rectangles left between the timbers of a wall, to be filled. */
function panels() {
  const out: { wall: (typeof WALLS)[number]; a: number; b: number; lo: number; hi: number }[] = [];
  for (const wall of WALLS) {
    const upright = [-wall.span, ...(wall.span === L ? [0] : []), ...STUDS[wall.name], wall.span].sort(
      (p, q) => p - q,
    );
    const top = wall.span === L ? PLATE : TIE;
    upright.slice(1).forEach((right, i) => {
      const left = upright[i];
      const a = left + 0.08;
      const b = right - 0.08;
      const hole = OPENINGS[wall.name].find(([p, q]) => p < (a + b) / 2 && q > (a + b) / 2);
      if (!hole) out.push({ wall, a, b, lo: FLOOR, hi: top });
      else {
        if (hole[2] > FLOOR) out.push({ wall, a, b, lo: FLOOR, hi: hole[2] - 0.05 });
        out.push({ wall, a, b, lo: hole[3] + 0.05, hi: top });
      }
    });
  }
  return out;
}

/** Bakes one mesh per wall, so the infill can open outwards. */
const byWall = (make: (p: ReturnType<typeof panels>[number]) => THREE.Mesh[], reach: number) =>
  WALLS.map((w) =>
    spread(
      merged(
        panels()
          .filter((p) => p.wall === w)
          .flatMap(make),
      ),
      w.out[0] * reach,
      0,
      w.out[2] * reach,
    ),
  );

const wattle = () =>
  group(
    ...byWall(({ wall, a, b, lo, hi }) => {
      const out: THREE.Mesh[] = [];
      const stakes = Math.max(2, Math.round((b - a) / 0.28));
      const step = (b - a) / stakes;
      for (let i = 0; i < stakes; i++) {
        const u = a + (i + 0.5) * step;
        out.push(member(wall.at(u, lo), wall.at(u, hi), 0.024, 0.024));
      }
      const rods = Math.max(2, Math.round((hi - lo) / 0.1));
      for (let r = 0; r < rods; r++) {
        const y = lo + ((r + 0.5) * (hi - lo)) / rods;
        // Rods weave: each passes alternate sides of successive stakes.
        for (let i = 0; i < stakes; i++) {
          const side = (i + r) % 2 ? 0.008 : -0.008;
          const u = a + i * step;
          out.push(member(wall.at(u, y, side), wall.at(u + step, y, side), 0.02, 0.012));
        }
      }
      return out;
    }, 0.55),
  );

const daub = () =>
  group(
    ...byWall(({ wall, a, b, lo, hi }) => {
      const [x, y, z] = wall.at((a + b) / 2, (lo + hi) / 2);
      const long = wall.span === L;
      return [at(box(long ? b - a : 0.092, hi - lo, long ? 0.092 : b - a), x, y, z)];
    }, 1.15),
    ...[-1, 1].map((side) => {
      // Gable triangles above the end tie beams.
      const s = new THREE.Shape();
      const base = TIE + 0.2;
      const top = RIDGE - 0.1;
      const half = ((top - base) / SLOPE.y) * W;
      s.moveTo(-half, base);
      s.lineTo(half, base);
      s.lineTo(0, top);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
      g.rotateY(Math.PI / 2);
      g.translate(side * L - 0.04, 0, 0);
      return spread(mesh(g), side * 1.15, 0, 0);
    }),
  );

export default function build(): ExhibitModel {
  return {
    parts: {
      foundation: foundation(),
      frame: group(),
      sills: sills(),
      posts: posts(),
      plates: plates(),
      'tie-beams': ties(),
      braces: braces(),
      studs: studs(),
      pegs: pegs(),
      floor: group(),
      joists: joists(),
      floorboards: boards(),
      roof: group(),
      rafters: rafters(),
      'collar-beams': collars(),
      battens: battens(),
      shingles: shingles(),
      infill: group(),
      wattle: wattle(),
      daub: daub(),
    },
  };
}
