import * as THREE from 'three';
import type { Vec3 } from '../../engine/geometry';
import { blend, carve, ellipsoid, type Field, vessel } from '../../engine/sculpt';

/** The long axis of the left ventricle leans this far, so the apex points down and to the left. */
export const TILT = 0.5;
export const LEFT: Vec3 = [2.1, -1.9, -0.4];
const RIGHT: Vec3 = [-0.6, -1.5, 0.6];

export const min =
  (...fields: Field[]): Field =>
  (x, y, z) => {
    // A plain loop: this runs millions of times, and building an array for each call is slow.
    let best = Infinity;
    for (const f of fields) best = Math.min(best, f(x, y, z));
    return best;
  };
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
export const MITRAL = { at: [2.75, 1.15, -0.75] as Vec3, out: [-0.12, -1, 0.05] as Vec3, r: 1.3 };
export const TRICUSPID = { at: [-2.0, 0.05, 0.15] as Vec3, out: [0.5, -1, 0.1] as Vec3, r: 1.45 };
export const AORTIC = { at: [0.35, 1.75, -0.35] as Vec3, out: [-0.25, 1, 0.1] as Vec3, r: 1.1 };
export const PULMONARY = { at: [1.0, 2.05, 2.0] as Vec3, out: [0.3, 1, -0.2] as Vec3, r: 1.1 };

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

export const AORTA: Vec3[] = [
  [0.35, 1.75, -0.35],
  [-0.1, 3.3, -0.1],
  [-0.15, 5.0, 0.05],
  [0.5, 6.5, -0.4],
  [1.7, 7.0, -1.5],
  [2.8, 6.2, -2.7],
  [3.1, 4.5, -3.6],
  [3.1, 2.6, -4.1],
];
export const TRUNK: Vec3[] = [
  [1.0, 2.05, 2.0],
  [1.45, 3.4, 1.55],
  [1.75, 4.55, 0.4],
  [1.8, 4.95, -0.9],
];
export const LUNG_RIGHT: Vec3[] = [
  [1.8, 4.9, -0.8],
  [0.8, 5.0, -1.9],
  [-1.2, 4.9, -2.4],
  [-4.2, 4.6, -2.5],
];
export const LUNG_LEFT: Vec3[] = [
  [1.8, 4.9, -0.8],
  [3.0, 5.0, -1.4],
  [5.2, 4.7, -1.9],
];
export const UPPER: Vec3[] = [
  [-2.3, 7.6, -0.7],
  [-2.4, 5.6, -0.6],
  [-2.5, 2.6, -0.4],
];
export const LOWER: Vec3[] = [
  [-3.0, -2.2, -2.6],
  [-2.95, -0.8, -2.3],
  [-2.7, 1.4, -0.9],
];
export const LUNG_VEINS: Vec3[][] = [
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
export const leftOuter = cut(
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
export const rightOuter = cut(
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

const CELL = 0.15;
const veinsOuter = min(...LUNG_VEINS.map((p) => vessel(p, 0.62)));
const veinsInner = min(...LUNG_VEINS.map((p) => vessel(p, 0.4)));
const upperInner = vessel(UPPER, 0.94);
const lowerInner = vessel(LOWER, 1.0);
const branches = min(...BRANCHES.map(([p, r]) => vessel(p, r + 0.18)));
const branchBores = min(...BRANCHES.map(([p, r]) => vessel(p, r - 0.12)));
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

// Papillary muscles stand on the ventricle wall. Each one holds cords from two neighbouring cusps.
export const leftPillars: [Vec3, Vec3][] = [
  [
    [4.0, -3.2, 0.1],
    [3.0, -1.5, -0.1],
  ],
  [
    [2.0, -3.9, -1.6],
    [2.2, -1.9, -1.0],
  ],
];
export const rightPillars: [Vec3, Vec3][] = [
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

/**
 * What `surface` needs to mesh each solid. The slowest come first, so that workers finish together.
 * Each is cut back by the one it leans on, so walls meet and never overlap.
 */
export const SOLIDS = {
  left: [
    cut(leftOuter, min(leftInner, bore(MITRAL, 1, 1.4), bore(AORTIC, 1.2, 1.2, 1.12)), 0.25),
    [-1.6, -6.4, -3.3],
    [5.7, 2.6, 2.5],
    CELL,
  ],
  aorta: [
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
  ],
  right: [
    cut(
      cut(rightOuter, grown(leftOuter, 0.03)),
      min(rightInner, bore(TRICUSPID, 1.6, 1.2), bore(PULMONARY, 0.8, 1), grown(aortaBody, 0.04)),
      0.2,
    ),
    [-4.2, -5.6, -2.3],
    [2.9, 2.5, 3.8],
    CELL,
  ],
  trunk: [
    cut(
      cut(trunkBody, min(trunkBore, grown(aortaBody, 0.04), grown(rightOuter, 0.02), below(outflow))),
      beyond('x', -3.9, 4.9),
      0.05,
    ),
    [-4.1, 1.7, -3.6],
    [5.2, 6.2, 3.4],
    0.16,
  ],
  lungVeins: [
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
  ],
  leftAtrium: [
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
  ],
  rightAtrium: [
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
  ],
  cavae: [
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
  ],
  pillars: [
    cut(
      min(...leftPillars.map((p) => pillar(p, 0.5)), ...rightPillars.map((p) => pillar(p, 0.34))),
      (x, y, z) => -Math.min(leftInner(x, y, z), rightInner(x, y, z)) - 0.03,
      0.06,
    ),
    [-3.7, -5, -2.5],
    [4.8, -1, 2.6],
    0.11,
  ],
} satisfies Record<string, [Field, Vec3, Vec3, number]>;
