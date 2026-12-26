import * as THREE from 'three';
import {
  type Arc,
  at,
  blades,
  type ExhibitModel,
  Flow,
  group,
  merged,
  mesh,
  type PartMesh,
  type Section,
  spread,
  tube,
  turned,
} from '../../engine/geometry';

// One unit is about 0.7 m. The shafts lie along X, and air enters at -X.
type Profile = [number, number][];

const UPPER: Arc = [-Math.PI / 2, Math.PI / 2];
const LOWER: Arc = [Math.PI / 2, (3 * Math.PI) / 2];
const rad = THREE.MathUtils.degToRad;
const mix = THREE.MathUtils.lerp;

/** The same thing built on each half of a split casing, which opens up and down. */
function halves(half: (arc: Arc) => PartMesh, apart: number) {
  return group(spread(half(UPPER), 0, apart, 0), spread(half(LOWER), 0, -apart, 0));
}

/** A blade row whose section does not change along the span. */
const row = (count: number, x: number, hub: number, tip: number, chord: number, stagger: number, arc?: Arc) =>
  blades(
    count,
    x,
    hub,
    tip,
    () => ({ chord, stagger: rad(stagger), thickness: 0.1, camber: 0.07 * Math.sign(stagger) }),
    { across: 3, arc },
  );

/** Thickens a line of [x, radius] points inwards into a closed wall. */
const wall = (line: Profile, thickness: number): Profile => [
  ...line,
  ...line.map(([x, r]): [number, number] => [x, r - thickness]).reverse(),
];

/** A fair curve through a few [x, radius] points, so a shell has no flats in its outline. */
const faired = (line: Profile): Profile =>
  new THREE.SplineCurve(line.map(([x, r]) => new THREE.Vector2(x, r)))
    .getPoints(line.length * 2)
    .map((v): [number, number] => [v.x, v.y]);

function fan() {
  // Slow at the root and faster than sound at the tip, so the blade twists to meet the air.
  const blade = (s: number): Section => ({
    chord: mix(0.42, 0.55, Math.sin((s * Math.PI) / 1.6)),
    stagger: -rad(mix(24, 61, s ** 0.8)),
    thickness: mix(0.13, 0.04, s),
    camber: mix(-0.11, -0.025, s),
  });
  return merged([
    turned([
      [-1.79, 0.13],
      [-1.79, 0.49],
      [-1.42, 0.53],
      [-1.42, 0.13],
    ]),
    blades(22, -1.6, 0.49, 1.5, blade, { spans: 10, across: 8 }),
  ]);
}

function spinner() {
  const line: Profile = [];
  for (let i = 0; i <= 12; i++) {
    const s = i / 12;
    line.push([-2.36 + 0.56 * s, 0.485 * s ** 0.62]);
  }
  return turned([...line, [-1.8, 0.44], [-2.2, 0.17], [-2.3, 0]]);
}

function booster() {
  const rows = [-1.17, -0.97, -0.77];
  return merged([
    tube(-1.4, -0.66, 0.55, 0.51),
    tube(-1.06, -1.0, 0.52, 0.13),
    ...rows.map((x, i) => row(48, x, 0.54, 0.79 - i * 0.005, 0.12, -42)),
  ]);
}

const STAGES = [0, 1, 2, 3, 4, 5];
/** Where the compressor narrows: the outer and inner walls of the air path at stage i. */
const casing = (i: number) => mix(0.77, 0.61, i / 5);
const drum = (i: number) => mix(0.45, 0.51, i / 5);

function compressor() {
  return merged([
    turned(
      wall(
        [
          [-0.44, drum(0)],
          [0.72, drum(5)],
        ],
        0.04,
      ),
    ),
    ...[0, 2, 4].map((i) => tube(-0.38 + i * 0.2, -0.33 + i * 0.2, drum(i) - 0.02, 0.24)),
    ...STAGES.map((i) =>
      row(38 + i * 4, -0.36 + i * 0.2, drum(i) - 0.005, casing(i) - 0.015, 0.115 - i * 0.008, -50),
    ),
  ]);
}

function compressorCase() {
  return halves(
    (arc) =>
      merged([
        turned(
          wall(
            [
              [-0.46, 0.82],
              [0.74, 0.65],
            ],
            0.04,
          ),
          undefined,
          32,
          arc,
        ),
        // Bolting flanges where the halves meet the next casing.
        turned(
          [
            [0.68, 0.659],
            [0.68, 0.74],
            [0.74, 0.74],
            [0.74, 0.65],
          ],
          undefined,
          32,
          arc,
        ),
        ...[0, 1, 2, 3, 4].map((i) =>
          row(22 + i * 2, -0.26 + i * 0.2, drum(i + 0.5) + 0.02, casing(i + 0.5) + 0.005, 0.09, 32, arc),
        ),
      ]),
    0.75,
  );
}

/** A ring of wall pierced by one row of holes, made as flat panels bent to the radius. */
function perforated(x0: number, x1: number, radius: number, hole: number) {
  const count = 24;
  const half = (Math.PI * radius) / count;
  const shape = new THREE.Shape();
  // Points along each edge let the panel follow the curve.
  const steps = 4;
  for (let i = 0; i <= steps; i++) shape.lineTo(x0, mix(half, -half, i / steps));
  for (let i = 0; i <= steps; i++) shape.lineTo(x1, mix(-half, half, i / steps));
  shape.curves.shift();
  shape.holes.push(new THREE.Path().absarc((x0 + x1) / 2, 0, hole, 0, Math.PI * 2, true));
  return Array.from({ length: count }, (_, k) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false, curveSegments: 7 });
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const angle = ((k + 0.5) / count) * Math.PI * 2 - p.getY(i) / radius;
      const r = radius + p.getZ(i);
      p.setXYZ(i, p.getX(i), r * Math.cos(angle), r * Math.sin(angle));
    }
    g.computeVertexNormals();
    return mesh(g);
  });
}

function combustor() {
  const bays = [0.9, 1.06, 1.22, 1.4];
  const liner = (radius: number) =>
    bays.slice(1).flatMap((x, i) => perforated(bays[i], x, radius, 0.034 - i * 0.007));
  return merged([
    ...liner(0.67),
    ...liner(0.385),
    // The dome closes the front, with a swirler cup for each fuel nozzle.
    turned([
      [0.9, 0.695],
      [0.86, 0.66],
      [0.84, 0.6],
      [0.84, 0.48],
      [0.86, 0.42],
      [0.9, 0.385],
      [0.92, 0.41],
      [0.89, 0.45],
      [0.875, 0.5],
      [0.875, 0.58],
      [0.89, 0.63],
      [0.92, 0.67],
    ]),
    ...around(16, () => at(tube(0.87, 0.93, 0.055, 0.032, undefined, 12), 0, 0.54, 0)),
  ]);
}

/** `count` copies of a mesh, turned round the axis. */
function around(count: number, make: () => PartMesh) {
  return Array.from({ length: count }, (_, k) => {
    const m = make();
    m.updateMatrix();
    m.applyMatrix4(new THREE.Matrix4().makeRotationX(((k + 0.5) / count) * Math.PI * 2));
    return m;
  });
}

function fuelNozzles() {
  const stem = () =>
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.79, 0.9, 0),
          new THREE.Vector3(0.79, 0.75, 0),
          new THREE.Vector3(0.79, 0.6, 0),
          new THREE.Vector3(0.81, 0.55, 0),
          new THREE.Vector3(0.87, 0.54, 0),
        ]),
        8,
        0.017,
        8,
      ),
    );
  return merged([
    ...around(16, stem),
    ...around(16, () => at(tube(0.85, 0.91, 0.03, 0.01, undefined, 8), 0, 0.54, 0)),
    ...around(16, () => mesh(new THREE.BoxGeometry(0.09, 0.025, 0.09).translate(0.79, 0.86, 0))),
    // The manifold that feeds them all.
    mesh(new THREE.TorusGeometry(0.9, 0.018, 8, 64).rotateY(Math.PI / 2).translate(0.79, 0, 0)),
  ]);
}

const hot = (chord: number, stagger: number) => (): Section => ({
  chord,
  stagger: rad(stagger),
  thickness: 0.24,
  camber: -0.13 * Math.sign(stagger),
});

function lpTurbine() {
  return merged([
    tube(1.92, 2.48, 0.47, 0.43),
    tube(2.17, 2.23, 0.44, 0.13),
    ...[1.98, 2.2, 2.42].map((x, i) =>
      blades(52, x, 0.465, 0.685 + i * 0.03, hot(0.12, -22), { across: 4, spans: 3 }),
    ),
  ]);
}

export default function build(): ExhibitModel {
  const bypass = [1, -1].map(
    (s) =>
      new Flow(
        [
          [-3.5, s * 1.08, 0],
          [-2.4, s * 1.12, 0],
          [-1.6, s * 1.16, 0],
          [-0.75, s * 1.22, 0],
          [0.5, s * 1.18, 0],
          [2, s * 1.13, 0],
          [4.2, s * 1.16, 0],
        ],
        26,
        0.035,
        'air-cool',
      ),
  );
  const core = [1, -1].map(
    (s) =>
      new Flow(
        [
          [-3.5, s * 0.6, 0],
          [-2.4, s * 0.6, 0],
          [-1.6, s * 0.66, 0],
          [-0.9, s * 0.68, 0],
          [-0.36, s * 0.62, 0],
          [0.6, s * 0.56, 0],
          [0.86, s * 0.54, 0],
        ],
        20,
        0.026,
        'air-cool',
      ),
  );
  const exhaust = [1, -1].map(
    (s) =>
      new Flow(
        [
          [0.94, s * 0.54, 0],
          [1.35, s * 0.55, 0],
          [1.7, s * 0.56, 0],
          [2.3, s * 0.59, 0],
          [2.9, s * 0.62, 0],
          [4.2, s * 0.48, 0],
        ],
        20,
        0.026,
        'air-hot',
      ),
  );
  // Only the flames behind the cut, where the liner is still there to hold them.
  const flames = Array.from({ length: 16 }, (_, k) => ((k + 0.5) / 16) * Math.PI * 2)
    .filter((angle) => Math.sin(angle) <= 0)
    .map((angle) => {
      const flame = mesh(
        turned([
          [0, 0],
          [0.05, 0.05],
          [0.14, 0.065],
          [0.26, 0.035],
          [0.36, 0],
        ]).geometry,
        'light',
      );
      return at(flame, 0.93, 0.54 * Math.cos(angle), 0.54 * Math.sin(angle));
    });

  return {
    parts: {
      inlet: turned([
        ...faired([
          [-2.72, 1.6],
          [-2.75, 1.66],
          [-2.7, 1.73],
          [-2.55, 1.79],
          [-2.3, 1.83],
          [-1.97, 1.85],
        ]),
        [-1.97, 1.81],
        [-2.3, 1.79],
        [-2.53, 1.75],
        [-2.66, 1.69],
        [-2.7, 1.655],
        [-2.66, 1.61],
        [-2.55, 1.57],
        [-2.3, 1.57],
        [-1.97, 1.58],
        [-1.97, 1.53],
        [-2.3, 1.52],
        [-2.58, 1.53],
      ]),
      cowl: halves(
        (arc) =>
          turned(
            [
              ...faired([
                [-1.95, 1.85],
                [-1.3, 1.855],
                [-0.6, 1.8],
                [0.1, 1.67],
                [0.75, 1.46],
              ]),
              ...faired([
                [0.75, 1.43],
                [0.1, 1.5],
                [-0.5, 1.56],
              ]),
              [-0.52, 1.62],
              [-1.95, 1.62],
            ],
            undefined,
            40,
            arc,
          ),
        2.3,
      ),
      'fan-case': turned([
        [-1.97, 1.53],
        [-1.97, 1.61],
        [-1.92, 1.61],
        [-1.92, 1.575],
        [-1.4, 1.575],
        [-1.38, 1.6],
        [-1.32, 1.6],
        [-1.3, 1.575],
        [-0.6, 1.575],
        [-0.6, 1.61],
        [-0.55, 1.61],
        [-0.55, 1.53],
      ]),
      'guide-vanes': merged([
        blades(
          40,
          -0.75,
          0.875,
          1.528,
          () => ({ chord: 0.24, stagger: rad(20), thickness: 0.09, camber: 0.08 }),
          { spans: 3, across: 6 },
        ),
        turned([
          [-1.12, 0.845],
          [-1.08, 0.868],
          [-0.98, 0.88],
          [-0.5, 0.88],
          [-0.5, 0.82],
          [-1.08, 0.825],
        ]),
        row(44, -1.07, 0.57, 0.827, 0.09, 30),
        row(44, -0.87, 0.57, 0.827, 0.09, 30),
      ]),
      'lp-spool': group(),
      fan: fan(),
      spinner: spinner(),
      booster: booster(),
      'lp-shaft': turned([
        [-1.76, 0.07],
        [-1.76, 0.12],
        [-1.73, 0.13],
        [2.47, 0.13],
        [2.5, 0.12],
        [2.5, 0.07],
      ]),
      'lp-turbine': lpTurbine(),
      'hp-spool': group(),
      'hp-compressor': compressor(),
      'hp-shaft': tube(-0.45, 1.76, 0.25, 0.19),
      'hp-turbine': merged([
        turned([
          [1.6, 0.25],
          [1.62, 0.33],
          [1.65, 0.4],
          [1.63, 0.45],
          [1.73, 0.45],
          [1.71, 0.4],
          [1.74, 0.33],
          [1.76, 0.25],
        ]),
        blades(56, 1.68, 0.445, 0.655, hot(0.1, -25), { across: 4, spans: 3 }),
      ]),
      'compressor-case': compressorCase(),
      'combustor-case': turned([
        [0.76, 0.66],
        [0.76, 0.74],
        [0.8, 0.74],
        [0.86, 0.8],
        [1.55, 0.8],
        [1.55, 0.83],
        [1.6, 0.83],
        [1.6, 0.765],
        [0.88, 0.765],
        [0.81, 0.69],
        [0.81, 0.66],
      ]),
      combustor: combustor(),
      'fuel-nozzles': fuelNozzles(),
      'hp-nozzle': merged([
        blades(36, 1.53, 0.445, 0.665, hot(0.13, 48), { across: 3, spans: 2 }),
        tube(1.45, 1.6, 0.695, 0.66),
        tube(1.45, 1.59, 0.45, 0.415),
      ]),
      'lpt-case': merged([
        turned(
          wall(
            [
              [1.62, 0.71],
              [1.78, 0.73],
              [2.54, 0.8],
            ],
            0.03,
          ),
        ),
        ...[1.86, 2.09, 2.31].map((x, i) =>
          blades(44, x, 0.49, 0.71 + i * 0.022, hot(0.1, 40), { across: 3, spans: 2 }),
        ),
      ]),
      'core-cowl': halves(
        (arc) =>
          turned(
            wall(
              faired([
                [-0.48, 0.88],
                [0.1, 0.94],
                [0.8, 0.98],
                [1.6, 0.97],
                [2.2, 0.93],
                [2.62, 0.88],
              ]),
              0.03,
            ),
            undefined,
            40,
            arc,
          ),
        1.5,
      ),
      nozzle: turned(
        wall(
          faired([
            [2.62, 0.88],
            [2.9, 0.82],
            [3.3, 0.69],
          ]),
          0.025,
        ),
      ),
      'tail-cone': turned([
        ...faired([
          [2.56, 0.47],
          [2.75, 0.45],
          [3, 0.35],
          [3.25, 0.2],
          [3.45, 0.08],
          [3.5, 0],
        ]),
        [3.42, 0],
        [3.2, 0.17],
        [2.95, 0.32],
        [2.72, 0.42],
        [2.56, 0.44],
      ]),
    },
    motion: {
      cutaway: true,
      show: [
        'fan',
        'spinner',
        'booster',
        'lp-shaft',
        'lp-turbine',
        'hp-compressor',
        'hp-shaft',
        'hp-turbine',
        'compressor-case',
        'combustor',
        'fuel-nozzles',
        'hp-nozzle',
        'lpt-case',
        'guide-vanes',
      ],
      frame: new THREE.Box3(new THREE.Vector3(-3.4, -1.9, -1.9), new THREE.Vector3(4.1, 1.9, 1.9)),
      extras: group(...bypass, ...core, ...exhaust, ...flames),
      tick(phase, parts) {
        parts['lp-spool'].rotation.x = phase * 1.1;
        parts['hp-spool'].rotation.x = phase * 2.9;
        // The cool streams crawl and the hot one runs, as the burning gas expands.
        for (const f of bypass) f.run(phase * 0.1);
        for (const f of core) f.run(phase * 0.1);
        for (const f of exhaust) f.run(phase * 0.24);
        flames.forEach((f, i) => {
          f.scale.set(1 + 0.12 * Math.sin(phase * 7 + i * 2.1), 1 + 0.08 * Math.sin(phase * 9 + i * 1.3), 1);
        });
        return 'Most of the air goes round the outside. The rest is squeezed, burned and used to turn the fan.';
      },
    },
  };
}
