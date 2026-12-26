import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Finish } from '../../engine/finishes';
import { type ExhibitModel, Flow, group, mesh, type Vec3 } from '../../engine/geometry';
import { blend, carve, ellipsoid, type Field, sculpted, vessel } from '../../engine/sculpt';

/**
 * An adult heart seen from the front, in centimetres: +X is the owner's left, +Y up, +Z forward.
 * It is turned a little from life so that one vertical cut opens all four chambers.
 */
const UNIT = 0.42;
const smooth = THREE.MathUtils.smoothstep;

/** The long axis of the left ventricle leans this far, so the apex points down and to the left. */
const TILT = 0.5;
const LEFT: Vec3 = [2.1, -1.9, -0.4];
const RIGHT: Vec3 = [-0.6, -1.5, 0.6];

const min =
  (...fields: Field[]): Field =>
  (x, y, z) =>
    Math.min(...fields.map((f) => f(x, y, z)));
const cut =
  (a: Field, b: Field, k = 0.12): Field =>
  (x, y, z) =>
    carve(a(x, y, z), b(x, y, z), k);
const join =
  (a: Field, b: Field, k: number): Field =>
  (x, y, z) =>
    blend(a(x, y, z), b(x, y, z), k);
const grown =
  (f: Field, by: number): Field =>
  (x, y, z) =>
    f(x, y, z) - by;

/** Everything outside a slab, for trimming vessels to clean ends. */
const beyond =
  (axis: 'x' | 'y', lo: number, hi: number): Field =>
  (x, y) =>
    Math.min((axis === 'x' ? x : y) - lo, hi - (axis === 'x' ? x : y));

// Where the four valves sit, and which way blood leaves each of them.
const MITRAL = { at: [2.75, 1.15, -0.75] as Vec3, out: [-0.12, -1, 0.05] as Vec3, r: 1.3 };
const TRICUSPID = { at: [-2.0, 0.05, 0.15] as Vec3, out: [0.5, -1, 0.1] as Vec3, r: 1.45 };
const AORTIC = { at: [0.35, 1.75, -0.35] as Vec3, out: [-0.25, 1, 0.1] as Vec3, r: 1.1 };
const PULMONARY = { at: [1.0, 2.05, 2.0] as Vec3, out: [0.3, 1, -0.2] as Vec3, r: 1.1 };

/** Everything on one side of a plane: the far side, in the direction of `n`, counts as inside. */
const past = (at: Vec3, n: Vec3): Field => {
  const l = Math.hypot(...n);
  return (x, y, z) => -((x - at[0]) * n[0] + (y - at[1]) * n[1] + (z - at[2]) * n[2]) / l;
};

/** A straight bore through a valve ring, reaching `back` upstream and `on` downstream. */
const bore = (v: typeof MITRAL, back: number, on: number, r = v.r): Field => {
  const d = new THREE.Vector3(...v.out).normalize();
  const p = (t: number): Vec3 => [v.at[0] + d.x * t, v.at[1] + d.y * t, v.at[2] + d.z * t];
  return vessel([p(-back), p(on)], r, r, 1);
};

const AORTA: Vec3[] = [
  [0.35, 1.75, -0.35],
  [-0.1, 3.3, -0.1],
  [-0.15, 5.0, 0.05],
  [0.5, 6.5, -0.4],
  [1.7, 7.0, -1.5],
  [2.8, 6.2, -2.7],
  [3.1, 4.5, -3.6],
  [3.1, 2.6, -4.1],
];
const TRUNK: Vec3[] = [
  [1.0, 2.05, 2.0],
  [1.45, 3.4, 1.55],
  [1.75, 4.55, 0.4],
  [1.8, 4.95, -0.9],
];
const LUNG_RIGHT: Vec3[] = [
  [1.8, 4.9, -0.8],
  [0.8, 5.0, -1.9],
  [-1.2, 4.9, -2.4],
  [-4.2, 4.6, -2.5],
];
const LUNG_LEFT: Vec3[] = [
  [1.8, 4.9, -0.8],
  [3.0, 5.0, -1.4],
  [5.2, 4.7, -1.9],
];
const UPPER: Vec3[] = [
  [-2.3, 7.6, -0.7],
  [-2.4, 5.6, -0.6],
  [-2.5, 2.6, -0.4],
];
const LOWER: Vec3[] = [
  [-3.0, -2.2, -2.6],
  [-2.95, -0.8, -2.3],
  [-2.7, 1.4, -0.9],
];
const LUNG_VEINS: Vec3[][] = [
  [
    [-4.2, 3.7, -3.0],
    [-1.2, 3.4, -2.9],
    [1.8, 2.9, -1.6],
  ],
  [
    [-4.2, 1.9, -3.3],
    [-1.2, 2.0, -3.0],
    [1.8, 2.6, -1.6],
  ],
  [
    [5.9, 3.9, -2.3],
    [4.4, 3.5, -1.9],
    [2.7, 2.9, -1.5],
  ],
  [
    [5.9, 2.2, -2.7],
    [4.4, 2.4, -2.1],
    [2.7, 2.6, -1.5],
  ],
];

// Ventricles. The left is a thick cone; the right is a thin pocket wrapped round its side.
// Both end at the valve rings, where the atria and the great arteries take over.
const leftBase = past([2.75, 1.3, -0.75], [0.24, 0.97, 0]);
const rightBase = past([-2, 0.3, 0.15], [-0.45, 0.89, -0.1]);
const below =
  (f: Field): Field =>
  (x, y, z) =>
    -f(x, y, z);
const aorticRing = past(AORTIC.at, AORTIC.out);
const leftOuter = cut(
  join(
    // The wall swells into a collar that carries the ring of the mitral valve.
    cut(
      join(
        ellipsoid(LEFT, [2.8, 4.1, 2.7], TILT),
        vessel(
          [
            [2.4, -0.8, -0.65],
            [2.75, 1.6, -0.75],
          ],
          1.6,
          1.6,
          1,
        ),
        0.8,
      ),
      leftBase,
      0.12,
    ),
    vessel([[1.0, -0.6, -0.4], AORTIC.at], 1.35, 1.35, 1),
    0.5,
  ),
  aorticRing,
  0.1,
);
const leftInner = ellipsoid([1.95, -1.6, -0.4], [1.5, 3.1, 1.45], TILT);
const conus = (r: number) =>
  vessel(
    [
      [-0.2, -0.6, 1.5],
      [0.6, 0.9, 2.0],
      [1.0, 2.05, 2.0],
    ],
    r,
  );
const outflow = past(PULMONARY.at, PULMONARY.out);
const rightOuter = cut(
  join(
    cut(
      // The same collar, for the ring of the tricuspid valve.
      join(
        ellipsoid(RIGHT, [3.0, 3.7, 2.5], 0.6),
        vessel(
          [
            [-1.6, -1.6, 0.25],
            [-1.95, 1.2, 0.15],
          ],
          1.65,
          1.65,
          1,
        ),
        0.8,
      ),
      rightBase,
      0.12,
    ),
    conus(1.45),
    0.8,
  ),
  outflow,
  0.1,
);
const rightInner = cut(
  join(ellipsoid(RIGHT, [2.6, 3.3, 2.1], 0.6), conus(1.05), 0.8),
  grown(leftOuter, 0),
  0.3,
);

// Atria, each with its ear-shaped appendage.
const rightAtriumOuter = join(
  join(
    ellipsoid([-2.6, 2.0, -0.3], [1.9, 2.3, 1.9]),
    // The funnel down to the ring of the tricuspid valve.
    vessel(
      [
        [-2.0, 1.5, 0.25],
        [-1.85, 0.05, 0.4],
      ],
      1.65,
      1.85,
      1,
    ),
    0.5,
  ),
  ellipsoid([-1.35, 3.0, 1.1], [1.25, 0.75, 0.8], 0.3),
  0.5,
);
const rightAtriumInner = join(
  ellipsoid([-2.6, 2.0, -0.3], [1.65, 2.05, 1.65]),
  ellipsoid([-1.4, 3.0, 1.05], [0.95, 0.5, 0.55], 0.3),
  0.4,
);
const leftAtriumOuter = join(
  join(
    ellipsoid([2.3, 2.75, -1.35], [2.2, 1.6, 1.75]),
    // The funnel down to the ring of the mitral valve.
    vessel([[2.6, 2.4, -1.05], MITRAL.at], 1.45, 1.62, 1),
    0.5,
  ),
  ellipsoid([3.9, 3.0, 0.1], [0.8, 0.65, 1.15], -0.3),
  0.5,
);
const leftAtriumInner = join(
  ellipsoid([2.3, 2.75, -1.35], [1.92, 1.32, 1.47]),
  ellipsoid([3.8, 3.0, 0], [0.5, 0.36, 0.8], -0.3),
  0.4,
);

const aortaBore = vessel(AORTA, 1.06, 0.76, 28);
const aortaBody = join(
  vessel(AORTA, 1.32, 1.02, 28),
  // The three bulges behind the valve cusps.
  ellipsoid([0.2, 2.45, -0.3], [1.55, 0.85, 1.55], 0.24),
  0.3,
);
const BRANCHES: [Vec3[], number][] = [
  [
    [
      [0.1, 6.2, -0.1],
      [-0.3, 7.6, 0.1],
      [-0.9, 8.9, 0.1],
    ],
    0.52,
  ],
  [
    [
      [1.0, 6.7, -0.8],
      [1.15, 7.8, -0.7],
      [1.1, 8.9, -0.5],
    ],
    0.36,
  ],
  [
    [
      [2.0, 6.8, -1.8],
      [2.4, 7.8, -1.8],
      [3.1, 8.8, -1.5],
    ],
    0.42,
  ],
];

/**
 * How the ventricles squeeze. Muscle keeps its volume, so a wall that moves in must thicken: every
 * point keeps the same area of tissue between itself and the cavity, r' = sqrt(r² - lost area).
 * The ring of valves is held still by the skeleton of the heart, so the pull fades out towards it.
 */
function ventricles([x, y, z]: Vec3): Vec3 {
  const c = Math.cos(TILT);
  const s = Math.sin(TILT);
  const dx = x - LEFT[0];
  const dy = y - LEFT[1];
  const along = dy * c - dx * s;
  const px = dx * c + dy * s;
  const pz = z - LEFT[2];
  const r = Math.hypot(px, pz) || 1e-6;
  const hold = 1 - smooth(along, 0.6, 3);
  const cavity = 1.5 * Math.sqrt(Math.max(0.04, 1 - ((along - 0.1) / 3.2) ** 2));
  // Past the left wall lies the right cavity, which empties too and draws its free wall in.
  const beyond = smooth(r, 2.5, 4.4) * (px < 0 ? 1 : 0.3);
  const lost = hold * (0.62 * cavity * cavity + 3.6 * beyond);
  const k = Math.sqrt(Math.max(r * r - lost, r * r * 0.16)) / r;
  const lift = hold * 0.07 * (3 - along);
  const a = along + lift;
  return [LEFT[0] + px * k * c - a * s, LEFT[1] + px * k * s + a * c, LEFT[2] + pz * k];
}

/** The atria draw in towards their own middles. Their floor, the valve ring, stays put. */
function atria([x, y, z]: Vec3): Vec3 {
  const [cx, cy, cz] = x < 0.1 ? [-2.6, 2.0, -0.3] : [2.3, 2.75, -1.35];
  const k = 1 - 0.13 * smooth(y, 0.7, 2.4);
  return [cx + (x - cx) * k, cy + (y - cy) * k, cz + (z - cz) * k];
}

const scaled = (m: THREE.Mesh) => {
  m.geometry.scale(UNIT, UNIT, UNIT);
  return m;
};

/** Gives a mesh, still in centimetres, further shapes to move to, then scales it all for display. */
function moving(m: THREE.Mesh, ...shapes: THREE.BufferAttribute[]) {
  const g = m.geometry;
  g.morphAttributes.position = shapes;
  g.morphAttributes.normal = shapes.map((shape) => {
    const t = new THREE.BufferGeometry();
    t.setAttribute('position', shape);
    t.setIndex(g.index);
    t.computeVertexNormals();
    return t.getAttribute('normal') as THREE.BufferAttribute;
  });
  for (const shape of shapes) shape.applyMatrix4(new THREE.Matrix4().makeScale(UNIT, UNIT, UNIT));
  m.updateMorphTargets();
  return scaled(m);
}

const warped = (g: THREE.BufferGeometry, by: (p: Vec3) => Vec3) => {
  const from = g.getAttribute('position');
  const to = new Float32Array(from.count * 3);
  for (let i = 0; i < from.count; i++) to.set(by([from.getX(i), from.getY(i), from.getZ(i)]), i * 3);
  return new THREE.BufferAttribute(to, 3);
};
const beating = (m: THREE.Mesh, by: (p: Vec3) => Vec3) => moving(m, warped(m.geometry, by));

/** A closed sheet from a grid of points `p(u, v)`, both 0 to 1, given a thickness. */
function sheet(p: (u: number, v: number) => THREE.Vector3, nu: number, nv: number, thick: number) {
  const out: number[] = [];
  const n = new THREE.Vector3();
  const e = 1e-3;
  for (const side of [0.5, -0.5])
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        const v = j / nv;
        const a = p(Math.min(1, u + e), v).sub(p(Math.max(0, u - e), v));
        const b = p(u, Math.min(1, v + e)).sub(p(u, Math.max(0, v - e)));
        n.crossVectors(a, b).normalize();
        out.push(
          ...p(u, v)
            .addScaledVector(n, side * thick)
            .toArray(),
        );
      }
  return new Float32Array(out);
}
function sheetIndex(nu: number, nv: number) {
  const index: number[] = [];
  const w = nu + 1;
  const back = w * (nv + 1);
  const quad = (a: number, b: number, c: number, d: number) => index.push(a, b, c, a, c, d);
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = i + j * w;
      quad(a, a + 1, a + 1 + w, a + w);
      quad(back + a, back + a + w, back + a + 1 + w, back + a + 1);
    }
  for (let i = 0; i < nu; i++) {
    const t = i + nv * w;
    quad(i, back + i, back + i + 1, i + 1);
    quad(t, t + 1, back + t + 1, back + t);
  }
  for (let j = 0; j < nv; j++) {
    const a = j * w;
    const b = a + nu;
    quad(a, a + w, back + a + w, back + a);
    quad(b, back + b, back + b + w, b + w);
  }
  return index;
}

/** Turns valve space, where blood flows along +Y, into the place of a valve. */
const seat = (v: typeof MITRAL) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...v.at),
    new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(...v.out).normalize(),
    ),
    new THREE.Vector3(1, 1, 1),
  );

type Edge = (cusp: number, s: number, open: boolean) => THREE.Vector3;

/** One valve: `cusps` leaflets hinged on a ring, with a closed shape and an open one. */
function valve(
  v: typeof MITRAL,
  cusps: number,
  turn: number,
  kind: 'pocket' | 'curtain',
): { mesh: THREE.Mesh; edge: Edge } {
  const half = Math.PI / cusps;
  const place = seat(v);
  const point = (cusp: number, s: number, t: number, open: boolean) => {
    const mid = turn + cusp * 2 * half;
    // A hair of space between neighbours, so the edges read when they meet.
    const phi = mid + s * half * 0.985;
    const polar = (r: number, a: number, y: number) => new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
    const meet = mid + Math.sign(s || 1) * half * 0.97;
    const f = Math.abs(s);
    if (kind === 'pocket') {
      const H = v.r * 0.95;
      const root = polar(v.r, phi, H * f * f - 0.15);
      const lip = open
        ? polar(v.r * (0.84 + 0.12 * f), phi, H * 1.08)
        : polar(v.r * Math.max(f, 0.03), meet, H * (0.72 + 0.28 * f));
      const p = root.lerp(lip, t);
      if (!open) p.y -= 0.5 * v.r * t * (1 - t) * (1 - f);
      return p;
    }
    const root = polar(v.r, phi, 0);
    const drop = v.r * (0.75 + 0.45 * Math.cos((s * Math.PI) / 2));
    const lip = open
      ? polar(v.r * 0.78, phi, drop)
      : polar(v.r * Math.max(f, 0.03), meet, v.r * (0.42 - 0.2 * f));
    const p = root.lerp(lip, t);
    // Closed cusps belly back towards the atrium, like a sail under load.
    if (!open) p.y -= 0.5 * v.r * t * (1 - t) * (1 - f * 0.6);
    return p;
  };
  const NU = 20;
  const NV = 10;
  const at = (open: boolean) => {
    const all: number[] = [];
    for (let c = 0; c < cusps; c++) all.push(...sheet((u, t) => point(c, u * 2 - 1, t, open), NU, NV, 0.09));
    return new THREE.BufferAttribute(new Float32Array(all), 3).applyMatrix4(place);
  };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', at(false));
  const one = sheetIndex(NU, NV);
  const step = 2 * (NU + 1) * (NV + 1);
  g.setIndex(Array.from({ length: cusps }, (_, c) => one.map((i) => i + c * step)).flat());
  g.computeVertexNormals();
  return {
    mesh: moving(mesh(g, 'fibrous'), at(true)),
    edge: (cusp, s, open) => point(cusp, s, 1, open).applyMatrix4(place),
  };
}

/** Thin cords as one mesh, each with its ends in two places. */
function cords(ends: { from: [THREE.Vector3, THREE.Vector3]; to: THREE.Vector3 }[], r: number) {
  const build = (k: 0 | 1) => {
    const all: number[] = [];
    for (const { from, to } of ends) {
      const a = from[k];
      const d = to.clone().sub(a).normalize();
      const u = new THREE.Vector3(0, 0, 1).cross(d).normalize();
      const w = d.clone().cross(u);
      for (const p of [a, to])
        for (let i = 0; i < 6; i++) {
          const t = (i / 6) * Math.PI * 2;
          all.push(
            ...p
              .clone()
              .addScaledVector(u, r * Math.cos(t))
              .addScaledVector(w, r * Math.sin(t))
              .toArray(),
          );
        }
    }
    return new THREE.BufferAttribute(new Float32Array(all), 3);
  };
  const index: number[] = [];
  ends.forEach((_, c) => {
    const o = c * 12;
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      index.push(o + i, o + j, o + 6 + j, o + i, o + 6 + j, o + 6 + i);
      if (i > 0 && i < 5) index.push(o, o + i + 1, o + i, o + 6, o + 6 + i, o + 7 + i);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', build(0));
  g.setIndex(index);
  g.computeVertexNormals();
  return moving(mesh(g, 'fibrous'), build(1));
}

/** Drops points onto the surface of a field, so a vessel can lie along it. */
function laid(points: Vec3[], on: Field, above: number): Vec3[] {
  const e = 0.02;
  return points.map((p) => {
    let [x, y, z] = p;
    for (let i = 0; i < 12; i++) {
      const d = on(x, y, z) - above;
      const g = [
        on(x + e, y, z) - on(x - e, y, z),
        on(x, y + e, z) - on(x, y - e, z),
        on(x, y, z + e) - on(x, y, z - e),
      ];
      const l = Math.hypot(g[0], g[1], g[2]) || 1;
      x -= (d * g[0]) / l;
      y -= (d * g[1]) / l;
      z -= (d * g[2]) / l;
    }
    return [x, y, z];
  });
}

/** A tapering branch through points, closed at both ends. */
function twig(points: Vec3[], r0: number, r1: number, finish?: Finish) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const n = points.length * 8;
  const g = new THREE.TubeGeometry(curve, n, 1, 8, false);
  const pos = g.getAttribute('position');
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, c);
    // The last ring closes to a point, which seals the end.
    const r = i === 0 || i === n ? 1e-3 : r0 + ((r1 - r0) * i) / n;
    for (let j = 0; j <= 8; j++) {
      const at = i * 9 + j;
      v.fromBufferAttribute(pos, at).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(at, v.x, v.y, v.z);
    }
  }
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const welded = mergeVertices(g, 1e-4);
  welded.computeVertexNormals();
  return mesh(welded, finish);
}

export default async function build(): Promise<ExhibitModel> {
  const CELL = 0.15;
  const veinsOuter = min(...LUNG_VEINS.map((p) => vessel(p, 0.62)));
  const veinsInner = min(...LUNG_VEINS.map((p) => vessel(p, 0.4)));
  const upperInner = vessel(UPPER, 0.94);
  const lowerInner = vessel(LOWER, 1.0);

  // Chambers. Each is cut back by the one it leans on, so walls meet and never overlap.
  const left = await sculpted(
    cut(leftOuter, min(leftInner, bore(MITRAL, 1, 1.4), bore(AORTIC, 1.2, 1.2, 1.12)), 0.25),
    [-1.6, -6.4, -3.3],
    [5.7, 2.6, 2.5],
    CELL,
    'muscle',
  );
  const right = await sculpted(
    cut(
      cut(rightOuter, grown(leftOuter, 0.03)),
      min(rightInner, bore(TRICUSPID, 1.6, 1.2), bore(PULMONARY, 0.8, 1), grown(aortaBody, 0.04)),
      0.2,
    ),
    [-4.2, -5.6, -2.3],
    [2.9, 2.5, 3.8],
    CELL,
    'muscle',
  );
  const rightAtrium = await sculpted(
    cut(
      cut(
        rightAtriumOuter,
        min(below(rightBase), grown(leftOuter, 0.04), grown(rightOuter, 0.03), grown(aortaBody, 0.05)),
      ),
      min(rightAtriumInner, bore(TRICUSPID, 1, 1), upperInner, lowerInner),
    ),
    [-4.8, -1.1, -2.5],
    [0.3, 4.7, 2.3],
    0.12,
    'muscle-pale',
  );
  const leftAtrium = await sculpted(
    cut(
      cut(
        leftAtriumOuter,
        min(
          below(leftBase),
          grown(leftOuter, 0.03),
          grown(aortaBody, 0.05),
          grown(vessel(TRUNK, 1.25), 0.05),
          grown(rightOuter, 0.05),
        ),
      ),
      min(leftAtriumInner, bore(MITRAL, 0.3, 1), veinsInner),
    ),
    [-0.1, 0.8, -3.4],
    [5.0, 4.6, 1.5],
    0.12,
    'muscle-pale',
  );

  // Great vessels.
  const branches = min(...BRANCHES.map(([p, r]) => vessel(p, r + 0.18)));
  const branchBores = min(...BRANCHES.map(([p, r]) => vessel(p, r - 0.12)));
  const aorta = await sculpted(
    cut(
      cut(
        join(aortaBody, branches, 0.35),
        min(aortaBore, branchBores, below(aorticRing), grown(leftOuter, 0.02)),
      ),
      min(beyond('y', -9, 8.5), (_x, y, z) => Math.max(z + 2, y - 3.1)),
      0.05,
    ),
    [-2.2, 1.2, -5.2],
    [4.5, 8.8, 1.6],
    0.16,
    'artery',
  );
  const trunkBody = join(
    vessel(TRUNK, 1.32, 1.05),
    min(vessel(LUNG_RIGHT, 0.92, 0.78), vessel(LUNG_LEFT, 0.92, 0.78)),
    0.4,
  );
  const trunkBore = join(
    vessel(TRUNK, 1.02, 0.8),
    min(vessel(LUNG_RIGHT, 0.6, 0.46), vessel(LUNG_LEFT, 0.6, 0.46)),
    0.3,
  );
  const trunk = await sculpted(
    cut(
      cut(trunkBody, min(trunkBore, grown(aortaBody, 0.04), grown(rightOuter, 0.02), below(outflow))),
      beyond('x', -3.9, 4.9),
      0.05,
    ),
    [-4.1, 1.7, -3.6],
    [5.2, 6.2, 3.4],
    0.16,
    'vein',
  );
  const cavae = await sculpted(
    cut(
      cut(
        min(vessel(UPPER, 1.24), vessel(LOWER, 1.3)),
        min(upperInner, lowerInner, grown(rightAtriumOuter, 0.02), grown(rightOuter, 0.02)),
      ),
      beyond('y', -1.9, 7.4),
      0.05,
    ),
    [-4.4, -2.1, -4.2],
    [-1, 7.6, 1],
    0.16,
    'vein',
  );
  const lungVeins = await sculpted(
    cut(
      cut(
        veinsOuter,
        min(
          veinsInner,
          grown(leftAtriumOuter, 0.02),
          grown(leftAtriumInner, 0.1),
          grown(rightAtriumOuter, 0.04),
        ),
      ),
      beyond('x', -3.9, 5.6),
      0.05,
    ),
    [-4.1, 1.1, -4.1],
    [5.8, 4.7, -1.1],
    0.125,
    'artery',
  );

  // Valves, each modelled shut, with an open shape to move to.
  const mitral = valve(MITRAL, 2, 0.35, 'curtain');
  const tricuspid = valve(TRICUSPID, 3, 0.4, 'curtain');
  const aortic = valve({ ...AORTIC, r: 1.08 }, 3, -Math.PI / 2, 'pocket');
  const pulmonary = valve({ ...PULMONARY, r: 1.02 }, 3, Math.PI / 2, 'pocket');

  // Papillary muscles stand on the ventricle wall. Each one holds cords from two neighbouring cusps.
  const leftPillars: [Vec3, Vec3][] = [
    [
      [4.0, -3.2, 0.1],
      [3.0, -1.5, -0.1],
    ],
    [
      [2.0, -3.9, -1.6],
      [2.2, -1.9, -1.0],
    ],
  ];
  const rightPillars: [Vec3, Vec3][] = [
    [
      [-0.9, -4.1, 1.5],
      [-0.9, -2.5, 1.1],
    ],
    [
      [-2.9, -3.0, 0.2],
      [-1.9, -2.0, 0.2],
    ],
    [
      [-0.6, -1.9, 1.9],
      [-0.9, -1.6, 1.2],
    ],
  ];
  const pillar = ([foot, tip]: [Vec3, Vec3], r: number) => vessel([foot, tip], r, r * 0.42, 1);
  const pillars = beating(
    await sculpted(
      cut(
        min(...leftPillars.map((p) => pillar(p, 0.5)), ...rightPillars.map((p) => pillar(p, 0.34))),
        (x, y, z) => -Math.min(leftInner(x, y, z), rightInner(x, y, z)) - 0.03,
        0.06,
      ),
      [-3.7, -5, -2.5],
      [4.8, -1, 2.6],
      0.11,
      'muscle-pale',
    ),
    ventricles,
  );
  const strings = (v: ReturnType<typeof valve>, cusps: number, tips: Vec3[]) =>
    Array.from({ length: cusps }, (_, c) =>
      [-0.85, -0.5, -0.17, 0.17, 0.5, 0.85].map((s) => {
        const shut = v.edge(c, s, false);
        const tip = tips
          .map((t) => new THREE.Vector3(...t))
          .sort((a, b) => a.distanceTo(v.edge(c, s, true)) - b.distanceTo(v.edge(c, s, true)))[0];
        return { from: [shut, v.edge(c, s, true)] as [THREE.Vector3, THREE.Vector3], to: tip };
      }),
    ).flat();
  const chordae = cords(
    [
      ...strings(
        mitral,
        2,
        leftPillars.map((p) => p[1]),
      ),
      ...strings(
        tricuspid,
        3,
        rightPillars.map((p) => p[1]),
      ),
    ],
    0.035,
  );

  // Coronary arteries lie in the grooves between the chambers.
  const skin = min(leftOuter, rightOuter);
  const branch = (points: Vec3[], r0: number, r1: number) =>
    beating(twig(laid(points, skin, r0 * 0.6), r0, r1), ventricles);
  const coronaries = group(
    // Down the front groove, with diagonals over the left ventricle.
    branch(
      [
        [2.4, 1.3, 1.6],
        [2.4, 0.2, 2.2],
        [2.6, -1.4, 2.4],
        [3.1, -3.2, 2.0],
        [3.9, -4.9, 0.9],
      ],
      0.19,
      0.08,
    ),
    branch(
      [
        [2.5, -0.4, 2.3],
        [3.5, -1.5, 1.8],
        [4.3, -2.9, 0.8],
      ],
      0.12,
      0.05,
    ),
    branch(
      [
        [2.45, 0.5, 2.1],
        [3.7, -0.2, 1.4],
        [4.6, -1.2, 0.4],
      ],
      0.12,
      0.05,
    ),
    // Round the left side, under the atrium.
    branch(
      [
        [2.4, 1.3, 1.6],
        [3.6, 0.9, 1.0],
        [4.5, 0.2, -0.3],
        [4.3, -0.4, -1.9],
      ],
      0.16,
      0.08,
    ),
    // The right coronary, round the other side, with its marginal branch.
    branch(
      [
        [-0.4, 1.5, 2.1],
        [-1.6, 1.0, 2.2],
        [-2.9, -0.2, 1.7],
        [-3.5, -1.6, 0.6],
        [-3.0, -2.9, -0.6],
      ],
      0.18,
      0.09,
    ),
    branch(
      [
        [-3.1, -0.8, 1.5],
        [-2.3, -2.4, 2.2],
        [-0.7, -4.0, 2.2],
        [0.8, -4.8, 1.6],
      ],
      0.11,
      0.05,
    ),
  );

  // The wiring: a node in the right atrium, a second on the way down, then two branches and a mesh.
  const SA: Vec3 = [-1.75, 3.82, 0.2];
  const AV: Vec3 = [-0.45, 0.85, -0.1];
  const paths: Vec3[][] = [
    [SA, [-1.0, 3.4, -0.2], [-0.65, 2.1, -0.3], AV],
    [
      AV,
      [0.05, 0.0, -0.1],
      [0.55, -1.2, 0],
      [1.6, -3.3, 0.1],
      [2.9, -4.5, 0],
      [4.0, -3.9, -0.1],
      [4.1, -1.9, -0.2],
    ],
    [
      AV,
      [-0.35, -0.2, 0.2],
      [-0.05, -1.6, 0.4],
      [0.7, -3.6, 0.5],
      [0.0, -4.4, 0.6],
      [-1.8, -3.9, 0.6],
      [-3.0, -2.2, 0.5],
    ],
  ];
  const nerve = (points: Vec3[], r0: number, r1: number) =>
    beating(twig(points, r0, r1), (p) => ventricles(p));
  const node = (at: Vec3, r: number) => {
    const g = new THREE.SphereGeometry(r, 20, 14);
    g.scale(1, 1.3, 0.8);
    g.translate(...at);
    return scaled(mesh(g));
  };
  const wiring = group(
    node(SA, 0.26),
    node(AV, 0.24),
    nerve(paths[0], 0.07, 0.07),
    nerve(paths[1], 0.12, 0.05),
    nerve(paths[2], 0.12, 0.05),
  );

  beating(left, ventricles);
  beating(right, ventricles);
  beating(rightAtrium, atria);
  beating(leftAtrium, atria);
  for (const m of [aorta, trunk, cavae, lungVeins]) scaled(m);

  // Blood. It fills each side while the ventricles rest and leaves while they squeeze.
  const flow = (points: Vec3[], count: number, finish: Finish) =>
    new Flow(
      points.map((p) => p.map((v) => v * UNIT) as Vec3),
      count,
      0.036,
      finish,
    );
  const RV: Vec3 = [-0.9, -2.6, 0.9];
  const LV: Vec3 = [2.4, -2.7, -0.2];
  const filling = [
    flow([UPPER[0], UPPER[1], [-2.6, 2.4, -0.2], TRICUSPID.at, RV], 22, 'vein'),
    flow([LOWER[0], LOWER[1], [-2.6, 1.2, -0.6], TRICUSPID.at, RV], 18, 'vein'),
    ...LUNG_VEINS.map((p) => flow([p[0], p[1], [2.4, 2.6, -1.3], MITRAL.at, LV], 16, 'artery')),
  ];
  const leaving = [
    flow([...TRUNK, ...LUNG_RIGHT.slice(1)], 26, 'vein'),
    flow([...TRUNK, ...LUNG_LEFT.slice(1)], 22, 'vein'),
    flow([LV, [1.2, 0.0, -0.4], ...AORTA], 34, 'artery'),
  ];
  const signals = paths.map((p) => {
    const f = new Flow(
      p.map((q) => q.map((v) => v * UNIT) as Vec3),
      1,
      0.09,
      'light',
    );
    return f;
  });

  const ventricular: THREE.Mesh[] = [left, right, pillars];
  for (const g of [coronaries, wiring])
    for (const m of g.children as THREE.Mesh[]) if (m.morphTargetInfluences) ventricular.push(m);

  return {
    parts: {
      'left-ventricle': left,
      'right-ventricle': right,
      'left-atrium': leftAtrium,
      'right-atrium': rightAtrium,
      aorta,
      'pulmonary-trunk': trunk,
      'venae-cavae': cavae,
      'pulmonary-veins': lungVeins,
      'mitral-valve': mitral.mesh,
      'tricuspid-valve': tricuspid.mesh,
      'aortic-valve': aortic.mesh,
      'pulmonary-valve': pulmonary.mesh,
      'papillary-muscles': group(pillars, chordae),
      'coronary-arteries': coronaries,
      'conduction-system': wiring,
    },
    motion: {
      cutaway: true,
      show: [
        'left-ventricle',
        'right-ventricle',
        'left-atrium',
        'right-atrium',
        'aorta',
        'pulmonary-trunk',
        'venae-cavae',
        'pulmonary-veins',
        'mitral-valve',
        'tricuspid-valve',
        'aortic-valve',
        'pulmonary-valve',
        'papillary-muscles',
        'conduction-system',
      ],
      frame: new THREE.Box3(new THREE.Vector3(-2, -2.7, -1.6), new THREE.Vector3(2.4, 3.6, 0.6)),
      extras: group(...filling, ...leaving, ...signals),
      tick(phase) {
        // One beat, drawn over 3.2 seconds: about a quarter of the speed of a heart at rest.
        const beats = phase / 3.2;
        const t = beats % 1;
        const squeeze = smooth(t, 0.3, 0.52) - smooth(t, 0.64, 0.8);
        const prime = smooth(t, 0.06, 0.18) - smooth(t, 0.26, 0.38);
        const inlets = 1 - smooth(t, 0.28, 0.33) + smooth(t, 0.7, 0.77);
        const outlets = smooth(t, 0.33, 0.39) - smooth(t, 0.62, 0.68);

        for (const m of ventricular) m.morphTargetInfluences?.fill(squeeze);
        for (const m of [leftAtrium, rightAtrium]) m.morphTargetInfluences?.fill(prime);
        for (const m of [mitral.mesh, tricuspid.mesh, chordae]) m.morphTargetInfluences?.fill(inlets);
        for (const m of [aortic.mesh, pulmonary.mesh]) m.morphTargetInfluences?.fill(outlets);

        // How far the blood has gone: it moves only while the way ahead is open.
        const filled = (Math.min(t, 0.3) + Math.max(t - 0.72, 0)) / 0.58;
        const sent = smooth(t, 0.33, 0.68);
        const beat = Math.floor(beats);
        for (const f of filling) f.run((beat + filled) * 0.5);
        for (const f of leaving) f.run((beat + sent) * 0.4);

        // The signal sweeps the atria, waits at the second node, then runs down both sides at once.
        const sweep = Math.min(Math.max(t / 0.14, 0), 0.999);
        const run = Math.min(Math.max((t - 0.24) / 0.16, 0), 0.999);
        signals[0].run(sweep);
        signals[1].run(run);
        signals[2].run(run);

        if (t < 0.24) return 'The atria squeeze first and top up the ventricles.';
        if (t < 0.68) return 'The ventricles squeeze. The inlet valves shut and the outlet valves open.';
        return 'The ventricles relax. The outlet valves shut, and blood pours in from the veins.';
      },
    },
  };
}
