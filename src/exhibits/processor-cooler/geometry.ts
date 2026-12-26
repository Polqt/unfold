import * as THREE from 'three';
import {
  at,
  blades,
  box,
  type ExhibitModel,
  extruded,
  Flow,
  group,
  member,
  merged,
  mesh,
  type PartMesh,
  sector,
  spread,
  tube,
  turned,
  type Vec3,
} from '../../engine/geometry';

// One unit is 2 cm. Y is up and the air travels along +X.

/** Where the four heat pipes cross the base, and how far out along Z each one climbs. */
const PIPES: [x: number, reach: number][] = [
  [-0.66, 1.25],
  [-0.22, 1.7],
  [0.22, 1.7],
  [0.66, 1.25],
];
const PIPE_Y = 0.77;
const PIPE_TOP = 5.4;
const BEND = 0.45;
const FAN_Y = 3.3;
const DECKS = 10;

const square = (w: number, d = w, r = 0.05) => {
  const s = new THREE.Shape();
  const [x, y] = [w / 2, d / 2];
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};

const pierce = (s: THREE.Shape, holes: [x: number, y: number, r: number][]) => {
  for (const [x, y, r] of holes)
    s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true) as THREE.Path);
  return s;
};

/** A flat plate lying between two heights. */
function plate(shape: THREE.Shape, y0: number, y1: number, curveSegments = 7) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return mesh(g);
}

/** A flat frame: a plate with a square opening. */
const rim = (outer: number, inner: number, y0: number, y1: number) => {
  const s = square(outer);
  s.holes.push(square(inner, inner, 0.03));
  return plate(s, y0, y1);
};

/** The same small part at every point of a grid. */
function grid(nx: number, nz: number, w: number, d: number, make: () => PartMesh, y: number) {
  const parts: PartMesh[] = [];
  for (let i = 0; i < nx; i++)
    for (let k = 0; k < nz; k++)
      parts.push(at(make(), (i / (nx - 1) - 0.5) * w, y, (k / (nz - 1) - 0.5) * d));
  return merged(parts);
}

/** The line of a heat pipe: down one side, through the base and up the other. */
function route(x: number, reach: number) {
  const p = (y: number, z: number) => new THREE.Vector3(x, y, z);
  const line = new THREE.CurvePath<THREE.Vector3>();
  line.add(new THREE.LineCurve3(p(PIPE_TOP, -reach), p(PIPE_Y + BEND, -reach)));
  line.add(
    new THREE.QuadraticBezierCurve3(p(PIPE_Y + BEND, -reach), p(PIPE_Y, -reach), p(PIPE_Y, BEND - reach)),
  );
  line.add(new THREE.LineCurve3(p(PIPE_Y, BEND - reach), p(PIPE_Y, reach - BEND)));
  line.add(
    new THREE.QuadraticBezierCurve3(p(PIPE_Y, reach - BEND), p(PIPE_Y, reach), p(PIPE_Y + BEND, reach)),
  );
  line.add(new THREE.LineCurve3(p(PIPE_Y + BEND, reach), p(PIPE_TOP, reach)));
  return line;
}

function sleeve(x: number, reach: number, outer: number, inner: number, sides = 14) {
  const ring = pierce(new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2) as THREE.Shape, [[0, 0, inner]]);
  return mesh(
    new THREE.ExtrudeGeometry(ring, {
      extrudePath: route(x, reach),
      steps: 62,
      curveSegments: sides,
      bevelEnabled: false,
    }),
  );
}

/** The spun-shut end of a pipe. */
function cap(x: number, z: number) {
  const outer: [number, number][] = [];
  const inner: [number, number][] = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    outer.push([0.2 * Math.sin(a), 0.15 * Math.cos(a)]);
    inner.unshift([0.15 * Math.sin(a), 0.12 * Math.cos(a)]);
  }
  const m = turned([...outer, ...inner], undefined, 14);
  m.rotation.z = Math.PI / 2;
  return at(m, x, PIPE_TOP, z);
}

function fins() {
  const holes = PIPES.flatMap(([x, z]): [number, number, number][] => [
    [x, z, 0.152],
    [x, -z, 0.152],
  ]);
  const shape = pierce(square(2, 4.1, 0.12), holes);
  // Three fins to a mesh. The blocks part as it opens, so light shows between them.
  return group(
    ...Array.from({ length: DECKS }, (_, i) =>
      spread(
        merged([0, 1, 2].map((n) => plate(shape, 1.5 + (i * 3 + n) * 0.128, 1.522 + (i * 3 + n) * 0.128, 6))),
        0,
        i * 0.09,
        0,
      ),
    ),
  );
}

function board() {
  const traces: PartMesh[] = [];
  const run = (...points: [number, number][]) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      traces.push(member([a[0], 0.003, a[1]], [b[0], 0.003, b[1]], 0.022, 0.012));
    }
  };
  // Bundles leave the socket, jog at 45 degrees and run to the edge.
  for (let i = 0; i < 16; i++) {
    const s = -0.9 + i * 0.12;
    const jog = 0.35;
    run([s, 1.1], [s, 1.35 + i * 0.03], [s + jog, 1.7 + i * 0.03], [s + jog, 2.75]);
    run([-1.1, s], [-1.35 - i * 0.03, s], [-1.7 - i * 0.03, s - jog], [-2.75, s - jog]);
  }
  const screws: [number, number, number][] = [
    [-1.5, 0, 0.09],
    [1.5, 0, 0.09],
  ];
  return group(plate(pierce(square(5.6, 5.6, 0.12), screws), -0.08, 0, 10), merged(traces, 'copper'));
}

function regulators() {
  const spots = Array.from({ length: 6 }, (_, i) => -2.1 + i * 0.84);
  const can = (x: number, z: number) => {
    const m = turned([
      [0.02, 0],
      [0.02, 0.17],
      [0.38, 0.17],
      [0.41, 0.15],
      [0.41, 0],
    ]);
    m.rotation.z = Math.PI / 2;
    return at(m, x, 0, z);
  };
  const chip = (x: number, z: number) => at(box(0.26, 0.06, 0.3), x, 0.03, z);
  const coil = (x: number, z: number) => at(box(0.44, 0.3, 0.44), x, 0.15, z);
  return group(
    merged([...spots.map((x) => coil(x, -2)), ...spots.slice(1).map((z) => coil(2, z))], 'ferrite'),
    merged([...spots.map((x) => can(x, -2.5)), ...spots.slice(1).map((z) => can(2.5, z))], 'aluminium'),
    merged(
      [...spots.map((x) => chip(x, -1.58)), ...spots.slice(1).map((z) => chip(1.68, z * 0.9))],
      'carbon',
    ),
  );
}

function die() {
  const tiles: PartMesh[] = [];
  // Eight cores round a shared cache, on the face that looks down at the board.
  for (const z of [-0.2, 0.2])
    for (let i = 0; i < 4; i++) tiles.push(at(box(0.19, 0.006, 0.16), -0.33 + i * 0.22, 0.267, z));
  for (let i = 0; i < 6; i++) tiles.push(at(box(0.12, 0.006, 0.14), -0.35 + i * 0.14, 0.267, 0));
  return group(at(box(0.9, 0.08, 0.6), 0, 0.31, 0), merged(tiles, 'copper'));
}

function mount() {
  const parts: PartMesh[] = [plate(square(3.4, 0.36, 0.1), 0.96, 1.04)];
  for (const x of [-1.5, 1.5]) {
    const screw = turned([
      [-0.08, 0],
      [-0.08, 0.06],
      [1.42, 0.06],
      [1.42, 0.13],
      [1.54, 0.13],
      [1.56, 0.11],
      [1.56, 0],
    ]);
    screw.rotation.z = Math.PI / 2;
    const coil = Array.from({ length: 33 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return new THREE.Vector3(0.1 * Math.cos(a), 1.06 + (i / 32) * 0.34, 0.1 * Math.sin(a));
    });
    const spring = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 64, 0.018, 5));
    parts.push(at(screw, x, 0, 0), at(spring, x, 0, 0));
  }
  return merged(parts);
}

function fanFrame() {
  const corners: [number, number, number][] = [
    [1.78, 1.78, 0.09],
    [-1.78, 1.78, 0.09],
    [1.78, -1.78, 0.09],
    [-1.78, -1.78, 0.09],
  ];
  const flange = () => pierce(square(4, 4, 0.3), [[0, 0, 1.9], ...corners]);
  const struts = [0.4, 1.97, 3.54, 5.11].map((a) =>
    member(
      [-1.11, 0.5 * Math.cos(a), 0.5 * Math.sin(a)],
      [-1.11, 1.93 * Math.cos(a + 0.35), 1.93 * Math.sin(a + 0.35)],
      0.14,
      0.1,
    ),
  );
  return at(
    merged([
      extruded(flange(), -2.3, -2.16, undefined, 40),
      extruded(flange(), -1.19, -1.05, undefined, 40),
      tube(-2.16, -1.19, 1.97, 1.9),
      tube(-1.17, -1.05, 0.62, 0.1),
      ...struts,
    ]),
    0,
    FAN_Y,
    0,
  );
}

function fanRotor() {
  const cup = turned([
    [-2.28, 0],
    [-2.28, 0.64],
    [-2.22, 0.72],
    [-1.3, 0.72],
    [-1.3, 0.66],
    [-2.18, 0.66],
    [-2.18, 0.08],
    [-1.25, 0.08],
    [-1.25, 0],
  ]);
  // Twisted along the span: the tip moves faster than the root, so it lies flatter.
  const swept = blades(
    7,
    -1.76,
    0.7,
    1.83,
    (s) => ({ chord: 1 + 0.22 * s, stagger: -(0.72 + 0.36 * s), thickness: 0.05, camber: -0.09 }),
    { spans: 8, across: 8 },
  );
  return at(group(merged([cup, swept]), tube(-2.14, -1.38, 0.655, 0.56, 'ferrite')), 0, FAN_Y, 0);
}

function fanMotor() {
  const quarter = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2);
  const turnedBy = (m: PartMesh, a: number) => {
    m.rotation.x = a;
    return m;
  };
  const arm = (w: number, h: number, l: number) => {
    const m = box(l, h, w);
    m.geometry.translate(-1.76, 0.33, 0);
    return m;
  };
  return at(
    group(
      merged([
        tube(-2.06, -1.46, 0.2, 0.14),
        ...quarter.map((a) => turnedBy(arm(0.12, 0.3, 0.6), a)),
        ...quarter.map((a) => extruded(sector(0.52, 0.45, a - 0.62, a + 0.62), -2.06, -1.46)),
      ]),
      merged(
        quarter.map((a) => turnedBy(arm(0.36, 0.2, 0.74), a)),
        'copper-wire',
      ),
      tube(-2.1, -1.17, 0.14, 0.085, 'brass'),
      tube(-1.36, -1.31, 0.6, 0.15, 'substrate'),
    ),
    0,
    FAN_Y,
    0,
  );
}

export default function build(): ExhibitModel {
  const frame = fanFrame();
  const rotor = fanRotor();
  const motor = fanMotor();

  // The cut runs down the middle of this pipe, so its whole circuit lies open.
  const [x, reach] = PIPES[2];
  const vapour = [1, -1].map(
    (s) =>
      new Flow(
        [
          [x, PIPE_Y, s * 0.1],
          [x, PIPE_Y, s * 0.9],
          [x, PIPE_Y + 0.12, s * (reach - 0.12)],
          [x, PIPE_Y + 0.6, s * reach],
          [x, 3, s * reach],
          [x, 5.2, s * reach],
        ],
        20,
        0.045,
        'air-hot',
      ),
  );
  // The water creeps home inside the lining, on the outside of the bend.
  const water = [1, -1].map(
    (s) =>
      new Flow(
        [
          [x, 5.2, s * (reach + 0.108)],
          [x, 3, s * (reach + 0.108)],
          [x, PIPE_Y + 0.5, s * (reach + 0.108)],
          [x, PIPE_Y, s * (reach - 0.07)],
          [x, PIPE_Y - 0.108, s * (reach - 0.5)],
          [x, PIPE_Y - 0.108, s * 0.1],
        ],
        26,
        0.03,
        'air-cool',
      ),
  );
  const heat = [-0.3, -0.1, 0.1, 0.3].map(
    (z) =>
      new Flow(
        [
          [x, 0.31, z * 0.7],
          [x, 0.45, z * 0.9],
          [x, PIPE_Y - 0.14, z * 1.5],
        ],
        3,
        0.03,
        'air-hot',
      ),
  );
  const lanes = [-1.35, -0.45, 0.45, 1.35].flatMap((z) =>
    [2.3, 3.3, 4.3].map((y): [number, number] => [y, z]),
  );
  const wind = (from: Vec3, to: Vec3, finish: 'air-cool' | 'air-hot') => {
    const mid = (t: number): Vec3 => [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * t) as Vec3;
    return new Flow([from, mid(0.33), mid(0.67), to], 6, 0.035, finish);
  };
  const cool = lanes.map(([y, z]) => wind([-3.7, y, z], [-0.6, y, z], 'air-cool'));
  const warm = lanes.map(([y, z]) => wind([-0.3, y, z], [2.4, y + 0.15, z], 'air-hot'));

  return {
    parts: {
      backplate: merged([
        plate(square(3.5, 0.7, 0.12), -0.18, -0.1),
        ...[-1.5, 1.5].map((sx) => {
          const post = tube(-0.12, -0.005, 0.085, 0.05, undefined, 20);
          post.rotation.z = Math.PI / 2;
          return at(post, sx, 0, 0);
        }),
      ]),
      motherboard: board(),
      regulators: regulators(),
      socket: group(
        merged([plate(square(2.25), 0, 0.07), rim(2.25, 1.93, 0.07, 0.24)]),
        spread(
          (() => {
            const pins = grid(
              24,
              24,
              1.7,
              1.7,
              () => {
                const pin = box(0.022, 0.056, 0.036);
                pin.rotation.z = 0.35;
                return pin;
              },
              0.094,
            );
            pins.userData.finish = 'gold';
            return pins;
          })(),
          0,
          0.12,
          0,
        ),
      ),
      processor: group(),
      substrate: group(
        plate(square(1.9), 0.126, 0.22),
        (() => {
          const pads = grid(24, 24, 1.7, 1.7, () => box(0.048, 0.008, 0.048), 0.124);
          pads.userData.finish = 'gold';
          return pads;
        })(),
      ),
      bumps: grid(
        26,
        17,
        0.84,
        0.54,
        () => mesh(new THREE.SphereGeometry(0.0125, 6, 5).scale(1, 2, 1)),
        0.243,
      ),
      die: die(),
      'inner-solder': at(box(0.9, 0.02, 0.6), 0, 0.36, 0),
      'heat-spreader': merged([
        rim(1.75, 1.46, 0.22, 0.37),
        plate(square(1.75, 1.75, 0.08), 0.37, 0.46),
        plate(square(1.5, 1.5, 0.08), 0.46, 0.55),
      ]),
      'load-plate': merged([
        rim(2.34, 1.54, 0.465, 0.515),
        rim(2.34, 2.2, 0.24, 0.465),
        member([-1.05, 0.42, 1.27], [1.2, 0.42, 1.27], 0.06, 0.06),
        member([1.2, 0.42, 1.27], [1.32, 0.42, 1.5], 0.06, 0.06),
      ]),
      paste: plate(square(1.42, 1.42, 0.2), 0.55, 0.575),
      base: (() => {
        const s = square(1.9, 0.385, 0.03);
        pierce(
          s,
          PIPES.map(([px]): [number, number, number] => [px, PIPE_Y - 0.7675, 0.152]),
        );
        const g = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: false, curveSegments: 14 });
        g.translate(0, 0.7675, -0.95);
        return mesh(g);
      })(),
      'heat-pipes': merged([
        ...PIPES.map(([px, r]) => sleeve(px, r, 0.15, 0.12)),
        ...PIPES.flatMap(([px, r]) => [cap(px, r), cap(px, -r)]),
      ]),
      wick: merged(PIPES.map(([px, r]) => sleeve(px, r, 0.1195, 0.095, 9))),
      fins: fins(),
      mount: mount(),
      fan: group(),
      'fan-frame': group(frame),
      'fan-rotor': group(rotor),
      'fan-motor': group(motor),
    },
    motion: {
      cutaway: true,
      show: [
        'die',
        'bumps',
        'substrate',
        'inner-solder',
        'heat-spreader',
        'paste',
        'base',
        'heat-pipes',
        'wick',
        'fins',
        'fan-frame',
        'fan-rotor',
        'socket',
        'motherboard',
      ],
      frame: new THREE.Box3(new THREE.Vector3(-2.6, -0.2, -2.3), new THREE.Vector3(1.6, 5.7, 2.3)),
      extras: group(...vapour, ...water, ...heat, ...cool, ...warm),
      tick(phase) {
        rotor.rotation.x = phase * 5;
        // Vapour rushes, water creeps: the same mass goes round, but it is far thinner as a gas.
        for (const f of vapour) f.run(phase * 0.22);
        for (const f of water) f.run(phase * 0.05);
        for (const f of heat) f.run(phase * 0.4);
        for (const f of [...cool, ...warm]) f.run(phase * 0.3);
        return 'Water boils off the hot base, condenses among the cold fins, and soaks back down the lining.';
      },
    },
  };
}
