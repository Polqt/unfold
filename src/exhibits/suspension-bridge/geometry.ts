import * as THREE from 'three';
import type { Finish } from '../../engine/finishes';
import {
  at,
  box,
  type ExhibitModel,
  Flow,
  group,
  member,
  merged,
  mesh,
  type PartMesh,
  spread,
  tube,
  type Vec3,
} from '../../engine/geometry';

// X runs along the bridge, Y is up and Y = 0 is the surface of the water.
// Heights follow a large bridge; the main span is shortened and the cables are thickened to be seen.

const TOWER = 5;
const SHORE = 9.4;
/** The two cable planes, and the two trusses just inside them. */
const CABLE_Z = 0.62;
const TRUSS_Z = 0.5;
const PANEL = 0.3;
const ENDS = [-1, 1];
const SIDES = [-1, 1];

const curve = (x: number) => {
  const d = Math.abs(x);
  if (d < TOWER) return 1.8 + 0.096 * d * d;
  const t = (d - TOWER) / (SHORE - TOWER);
  return 4.2 - 3.05 * t - 1 * t * (1 - t);
};
/** Height of a main cable: a parabola between the towers, rounded where it rides over the saddles. */
const cableY = (x: number) => {
  let sum = 0;
  for (let i = -8; i <= 8; i++) sum += curve(x + i * 0.0375);
  return sum / 17;
};
const slope = (x: number) => (cableY(x + 0.01) - cableY(x - 0.01)) / 0.02;
const TOP = cableY(TOWER) - 0.19;

/**
 * How far the bridge drops at x under a truck at a. A cable cannot stretch much, so a span that
 * dips under the load has to rise elsewhere: the area between the old and new curves stays zero.
 */
export function drop(x: number, a: number) {
  const [lo, hi] = Math.abs(a) < TOWER ? [-TOWER, TOWER] : a < 0 ? [-SHORE, -TOWER] : [TOWER, SHORE];
  if (a <= lo || a >= hi || x <= lo || x >= hi) return 0;
  const span = hi - lo;
  const [p, q] = [a - lo, x - lo];
  const line = (Math.min(p, q) * (span - Math.max(p, q))) / span;
  // The stiffening truss spreads the load, so the kink under the wheels is rounded off.
  const s = Math.min(0.9, p, span - p);
  const near = Math.max(0, s - Math.abs(q - p));
  return line - near ** 2 / (4 * s) - ((3 * p * (span - p) - s * s) / span ** 3) * q * (span - q);
}

/** A slab with this outline in X and Y, between two depths. */
const slab = (outline: [number, number][], z0: number, z1: number, finish: Finish) => {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
  return mesh(g.translate(0, 0, z0), finish);
};
/** The same outline at both ends of the bridge. */
const mirrored = (outline: [number, number][], end: number) =>
  outline.map(([x, y]): [number, number] => [x * end, y]);

/** A long bar with a joint in every panel, so that it can bend. */
const run = (x0: number, x1: number, y0: number, y1: number, z: number, width: number, finish?: Finish) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, width, Math.max(1, Math.round((x1 - x0) / 0.2)), 1, 1);
  return mesh(g.translate((x0 + x1) / 2, (y0 + y1) / 2, z), finish);
};

/** A round rope along a path. */
const rope = (points: Vec3[], radius: number, sides: number, steps: number) => {
  const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(path, steps, radius, sides);
};
const smooth = <T extends THREE.Object3D>(o: T) => {
  o.userData.smooth = true;
  return o;
};

/** Points every `step` from x0 to x1, both included. */
const steps = (x0: number, x1: number, step: number) => {
  const n = Math.round((x1 - x0) / step);
  return Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
};
const DECKS: [number, number][] = [
  [-9.4, -5.2],
  [-4.8, 4.8],
  [5.2, 9.4],
];
const NODES = DECKS.flatMap(([a, b]) => steps(a, b, PANEL));
const HANGERS = NODES.filter((x) => Math.abs(Math.abs(x) - TOWER) > 0.3 && cableY(x) > 1.72);

// The seven strands of a cable: one in the middle and six around it.
const STRANDS = [
  [0, 0],
  ...steps(0, 5, 1).map((i) => [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)]),
];
const SPLAY = 9.75;
const SHOE = 10.85;
const fall = slope(SHORE - 0.4);
/** Where strand (a, b) is at x. It leaves the bundle inside the anchorage. */
const strand = (x: number, [a, b]: number[], z: number): Vec3 => {
  const d = Math.abs(x);
  const y = d < SHORE - 0.4 ? cableY(x) : cableY(SHORE - 0.4) + fall * (d - SHORE + 0.4);
  const r = 0.028 + Math.max(0, d - SPLAY) * 0.17;
  return [x, y + b * r * Math.hypot(1, slope(Math.min(d, SHORE - 0.4))), z + a * r];
};

function cables() {
  const strands: PartMesh[] = [];
  const wraps: PartMesh[] = [];
  const xs = [-SHOE, ...steps(-SPLAY, SPLAY, 0.3), SHOE];
  for (const side of SIDES) {
    const z = side * CABLE_Z;
    for (const s of STRANDS)
      strands.push(
        mesh(
          rope(
            xs.map((x) => strand(x, s, z)),
            0.0138,
            6,
            130,
          ),
        ),
      );
    const path = steps(-9.6, 9.6, 0.3).map((x) => strand(x, [0, 0], z));
    const inner = rope(path, 0.044, 14, 124).toNonIndexed();
    for (const name of ['position', 'normal', 'uv']) {
      const a = inner.getAttribute(name);
      // Swapping two corners of every triangle turns the inner wall to face the wires.
      for (let i = 0; i < a.count; i += 3) {
        for (let k = 0; k < a.itemSize; k++) {
          const v = a.getComponent(i, k);
          a.setComponent(i, k, a.getComponent(i + 1, k));
          a.setComponent(i + 1, k, v);
        }
      }
    }
    inner.getAttribute('normal').applyMatrix4(new THREE.Matrix4().makeScale(-1, -1, -1));
    wraps.push(mesh(rope(path, 0.053, 14, 124)), mesh(inner));
  }
  return { wires: smooth(merged(strands, 'nickel')), wrapping: smooth(merged(wraps, 'paint-red')) };
}

function anchorage(end: number) {
  const block: [number, number][] = [
    [9.25, -0.6],
    [9.25, 0.62],
    [9.4, 0.7],
    [9.4, 1.38],
    [11.8, 1.38],
    [11.8, -0.6],
  ];
  const throat: [number, number][] = [
    [9.25, -0.6],
    [9.25, 0.62],
    [9.4, 0.7],
    [9.4, 1.02],
    [9.62, 0.86],
    [9.78, 0.02],
    [10.78, 0.02],
    [10.95, 0.2],
    [10.95, 0.72],
    [10.7, 1.05],
    [9.7, 1.12],
    [9.4, 1.26],
    [9.4, 1.38],
    [11.8, 1.38],
    [11.8, -0.6],
  ];
  const layers = [-1.05, -0.88, -0.36, 0.36, 0.88, 1.05];
  return spread(
    merged(
      layers.slice(1).map((z, i) => slab(mirrored(i % 2 ? throat : block, end), layers[i], z, 'concrete')),
      'concrete',
    ),
    end * 1.6,
    0,
    0,
  );
}

function eyebars(end: number) {
  const bars: PartMesh[] = [];
  for (const side of SIDES) {
    const z = side * CABLE_Z;
    for (const s of STRANDS) {
      const from = strand(end * (SHOE - 0.06), s, z);
      const to = strand(end * 11.5, s, z);
      // The bars run on parallel to the cable once they are in the concrete.
      bars.push(member(from, [to[0], to[1], from[2]], 0.03, 0.055));
      bars.push(at(box(0.09, 0.09, 0.06), ...from));
    }
    const plate = box(0.05, 0.62, 0.46);
    plate.rotation.z = Math.atan(fall) * end;
    bars.push(at(plate, ...strand(end * 11.5, [0, 0], z)));
  }
  return spread(merged(bars, 'steel'), end * 3.1, 0, 0);
}

// Ground level, from the middle of the river to the end of the bridge.
const BED: [number, number][] = [
  [0, -1.25],
  [3, -1.15],
  [5.8, -1.05],
  [7.2, -0.55],
  [8.3, 0.1],
  [9.1, 0.4],
  [12.2, 0.5],
];
const bedAt = (x: number) => {
  const i = Math.max(
    1,
    BED.findIndex(([d]) => d >= x),
  );
  const [[x0, y0], [x1, y1]] = [BED[i - 1], BED[i]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
/** Rock starts this far under the surface: deep silt in the river, thin soil on the bank. */
const cover = (x: number) => 0.45 - 0.33 * THREE.MathUtils.smoothstep(x, 5.8, 9);
const FLOOR = -2.75;
/** Solids that touch are kept this far apart, so their faces do not fight in the cutaway. */
const HAIR = 0.006;
const HOLE = 0.56;
const BLOCK: [number, number] = [9.25, 11.8];

function ground() {
  const rock = (x: number) => bedAt(x) - cover(x);
  const shore = 8.3 - (0.1 / 0.65) * 1.1;
  const across = [...BED.slice(1).map(([x]) => -x), ...BED.map(([x]) => x)].sort((a, b) => a - b);
  /** A surface followed from x0 to x1, with a point at every bend. */
  const along = (x0: number, x1: number, level: (x: number) => number) =>
    [x0, ...across.filter((x) => x > x0 && x < x1), x1].map((x): [number, number] => [x, level(Math.abs(x))]);
  const between = (
    x0: number,
    x1: number,
    lower: (x: number) => number,
    z: [number, number],
    finish: Finish,
  ) => {
    const upper = finish === 'water' ? () => 0 : (x: number) => bedAt(x) - HAIR;
    return slab([...along(x0, x1, lower), ...along(x0, x1, upper).reverse()], ...z, finish);
  };
  /** Bedrock in one piece, with a pit [from, to, depth] wherever a foundation stands. */
  const bedrock = (pits: [number, number, number][], z: [number, number]) => {
    const top: [number, number][] = [];
    let x = -12.2;
    for (const [from, to, depth] of pits) {
      top.push(...along(x, from, rock), [from, depth], [to, depth]);
      x = to;
    }
    top.push(...along(x, 12.2, rock));
    return slab(
      [[-12.2, FLOOR], [12.2, FLOOR], ...top.reverse().map(([x, y]): [number, number] => [x, y - HAIR])],
      ...z,
      'rock',
    );
  };
  const all: PartMesh[] = [];
  for (const z of [
    [-1.55, -1.05],
    [1.05, 1.55],
  ] as [number, number][]) {
    all.push(
      bedrock([], z),
      between(-12.2, 12.2, rock, z, 'daub'),
      between(-shore, shore, bedAt, z, 'water'),
    );
  }
  // The middle strip is left open where the foundations stand.
  const z: [number, number] = [-1.05 + HAIR, 1.05 - HAIR];
  const [a, b] = [TOWER - HOLE - HAIR, TOWER + HOLE + HAIR];
  const [c, d] = [BLOCK[0] - HAIR, BLOCK[1] + HAIR];
  all.push(
    bedrock(
      [
        [-d, -c, -0.6],
        [-b, -a, -2.2],
        [a, b, -2.2],
        [c, d, -0.6],
      ],
      z,
    ),
    between(-a, a, rock, z, 'daub'),
    between(-TOWER + 0.42 + HAIR, TOWER - 0.42 - HAIR, bedAt, z, 'water'),
  );
  for (const end of ENDS) {
    const piece = (x0: number, x1: number, lower: (x: number) => number, finish: Finish) =>
      between(Math.min(x0 * end, x1 * end), Math.max(x0 * end, x1 * end), lower, z, finish);
    all.push(
      piece(b, c, rock, 'daub'),
      piece(d, 12.2, rock, 'daub'),
      piece(TOWER + 0.42 + HAIR, shore, bedAt, 'water'),
    );
  }
  return joined(all);
}

/** Joins pieces that share a finish, because every separate mesh costs two draw calls per frame. */
const joined = (pieces: PartMesh[]) =>
  group(
    ...[...new Set(pieces.map((p) => p.userData.finish as Finish))].map((finish) =>
      merged(
        pieces.filter((p) => p.userData.finish === finish),
        finish,
      ),
    ),
  );

/** A box with no bottom. Its working chamber is filled with concrete once it reaches rock. */
function caisson(end: number) {
  const x = end * TOWER;
  const shell: [number, number][] = [
    [x - HOLE, -2.2],
    [x - HOLE, -1.35],
    [x + HOLE, -1.35],
    [x + HOLE, -2.2],
    [x + HOLE - 0.05, -2.2],
    [x + HOLE - 0.17, -1.78],
    [x - HOLE + 0.17, -1.78],
    [x - HOLE + 0.05, -2.2],
  ];
  const core: [number, number][] = [shell[7], shell[6], shell[5], shell[4]].map(([sx, y]) => [
    sx + Math.sign(x - sx) * HAIR,
    y - HAIR / 2,
  ]);
  const lid: [number, number][] = [shell[0], shell[1], shell[2], shell[3]];
  return [
    slab(shell, -0.915, 0.915, 'oak-dark'),
    slab(lid, -1.04, -0.92, 'oak-dark'),
    slab(lid, 0.92, 1.04, 'oak-dark'),
    slab(core, -0.91, 0.91, 'concrete'),
  ];
}

const pier = (end: number) => [
  at(box(0.84, 1.55 - HAIR, 2.1 - 4 * HAIR, 'concrete'), end * TOWER, -0.575 + HAIR / 2, 0),
  at(box(0.68, 0.18, 1.86, 'concrete'), end * TOWER, 0.29, 0),
];
const PIER_TOP = 0.38;

/** One storey of a tower leg: nine steel cells riveted into one column. */
const cells = (w: number, d: number, y0: number, y1: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -d / 2)
    .lineTo(w / 2, -d / 2)
    .lineTo(w / 2, d / 2)
    .lineTo(-w / 2, d / 2);
  const t = 0.022;
  const [cw, cd] = [(w - 4 * t) / 3, (d - 4 * t) / 3];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const [x, y] = [-w / 2 + t + i * (cw + t), -d / 2 + t + j * (cd + t)];
      const hole = new THREE.Path();
      hole
        .moveTo(x, y)
        .lineTo(x, y + cd)
        .lineTo(x + cw, y + cd)
        .lineTo(x + cw, y);
      s.holes.push(hole);
    }
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
  return mesh(g.rotateX(-Math.PI / 2).translate(0, y0, 0));
};

function tower(end: number) {
  const steel: PartMesh[] = [];
  const tiers: [w: number, d: number, top: number][] = [
    [0.46, 0.3, 1.62],
    [0.4, 0.27, 2.45],
    [0.34, 0.24, 3.2],
    [0.28, 0.21, TOP - 0.05],
  ];
  for (const side of SIDES) {
    let y = PIER_TOP + 0.05;
    steel.push(at(box(0.56, 0.05, 0.42), 0, PIER_TOP + 0.025, side * CABLE_Z));
    for (const [w, d, top] of tiers) {
      steel.push(at(cells(w, d, y, top), 0, 0, side * CABLE_Z));
      y = top;
    }
    steel.push(at(box(0.36, 0.05, 0.28), 0, TOP - 0.025, side * CABLE_Z));
  }
  // Portal struts above the road, each a fluted panel with a deeper head.
  for (const [y, h, w] of [
    [2.27, 0.3, 0.26],
    [3.03, 0.28, 0.22],
    [TOP - 0.2, 0.26, 0.18],
  ]) {
    steel.push(at(box(w, h, 1), 0, y, 0), at(box(w + 0.05, 0.05, 1), 0, y + h / 2, 0));
    for (const z of steps(-0.36, 0.36, 0.09)) steel.push(at(box(w + 0.03, h - 0.06, 0.03), 0, y - 0.01, z));
  }
  // Crossed braces below it.
  for (const x of [-0.13, 0.13]) {
    steel.push(
      member([x, 0.45, -0.5], [x, 0.92, 0.5], 0.05, 0.05),
      member([x, 0.92, -0.5], [x, 0.45, 0.5], 0.05, 0.05),
    );
  }
  return at(merged(steel, 'paint-red'), end * TOWER, 0, 0);
}

function saddles() {
  const all: PartMesh[] = [];
  for (const end of ENDS) {
    const xs = steps(TOWER - 0.3, TOWER + 0.3, 0.05);
    const outline = (lift: number) => {
      const top = [...xs].reverse().map((x): [number, number] => [x, cableY(x) + lift]);
      return mirrored([[TOWER - 0.17, TOP], [TOWER + 0.17, TOP], ...top], end);
    };
    for (const side of SIDES) {
      const z = side * CABLE_Z;
      all.push(
        slab(outline(-0.055), z - 0.056, z + 0.056, 'steel'),
        slab(outline(0.035), z - 0.1, z - 0.056, 'steel'),
        slab(outline(0.035), z + 0.056, z + 0.1, 'steel'),
      );
    }
  }
  return joined(all);
}

function hangers() {
  const bands: PartMesh[] = [];
  const ropes: PartMesh[] = [];
  for (const side of SIDES) {
    const z = side * CABLE_Z;
    for (const x of HANGERS) {
      const y = cableY(x);
      const band = tube(-0.055, 0.055, 0.072, 0.054, undefined, 16);
      band.rotation.z = Math.atan(slope(x));
      bands.push(at(band, x, y, z), at(box(0.07, 0.05, 0.03), x, y - 0.085, z));
      for (const dx of [-0.02, 0.02]) {
        const length = y - 0.09 - 1.38;
        const g = new THREE.CylinderGeometry(0.008, 0.008, length, 6);
        ropes.push(at(mesh(g), x + dx, 1.38 + length / 2, z));
        ropes.push(at(mesh(new THREE.CylinderGeometry(0.011, 0.018, 0.06, 8)), x + dx, 1.41, z));
      }
    }
  }
  return { bands: merged(bands, 'paint-red'), suspenders: smooth(merged(ropes, 'steel')) };
}

function deck() {
  const truss: PartMesh[] = [];
  const beams: PartMesh[] = [];
  const lateral: PartMesh[] = [];
  const [low, high] = [0.94, 1.27];
  for (const [x0, x1] of DECKS) {
    const nodes = steps(x0, x1, PANEL);
    for (const side of SIDES) {
      const z = side * TRUSS_Z;
      truss.push(
        run(x0, x1, high - 0.03, high + 0.03, z, 0.05),
        run(x0, x1, low - 0.03, low + 0.03, z, 0.05),
      );
      nodes.forEach((x, i) => {
        truss.push(at(box(0.026, high - low - 0.06, 0.036), x, (low + high) / 2, z));
        if (i === 0) return;
        const [a, b] = i % 2 ? [low + 0.03, high - 0.03] : [high - 0.03, low + 0.03];
        truss.push(member([nodes[i - 1], a, z], [x, b, z], 0.032, 0.032));
      });
    }
    nodes.forEach((x, i) => {
      // Where the cable dives past the road there is nothing to hang from, so the beam stops short.
      const reach = 2 * (HANGERS.includes(x) ? 0.67 : 0.53);
      beams.push(
        at(box(0.018, 0.056, reach), x, 1.34, 0),
        at(box(0.06, 0.012, reach), x, 1.374, 0),
        at(box(0.06, 0.012, reach), x, 1.306, 0),
      );
      lateral.push(at(box(0.03, 0.03, 0.95), x, low, 0));
      if (i === 0) return;
      const w = nodes[i - 1];
      lateral.push(
        member([w, low, -0.47], [x, low, 0.47], 0.028, 0.02),
        member([w, low, 0.47], [x, low, -0.47], 0.028, 0.02),
      );
    });
  }
  return {
    truss: merged(truss, 'paint-red'),
    beams: merged(beams, 'paint-red'),
    lateral: merged(lateral, 'paint-red'),
  };
}

function roadway() {
  const end = 11.8;
  const plate = [run(-end, end, 1.42, 1.445, 0, 0.84)];
  for (const z of steps(-0.36, 0.36, 0.12)) plate.push(run(-end, end, 1.38, 1.42, z, 0.022));
  for (const side of SIDES) {
    plate.push(
      run(-end, end, 1.445, 1.52, side * 0.4, 0.035),
      run(-end, end, 1.61, 1.625, side * 0.4, 0.014),
    );
    for (const x of steps(-end + 0.05, end - 0.05, PANEL))
      plate.push(at(box(0.012, 0.1, 0.012), x, 1.56, side * 0.4));
  }
  const lines = [-0.355, 0.355].map((z) => run(-end, end, 1.485, 1.4875, z, 0.012));
  for (const x of steps(-end + 0.3, end - 0.3, 0.4)) lines.push(at(box(0.18, 0.0025, 0.014), x, 1.48625, 0));
  return group(
    merged(plate, 'steel'),
    run(-end, end, 1.445, 1.485, 0, 0.765, 'asphalt'),
    merged(lines, 'paint-white'),
  );
}

function truck() {
  const wheels: PartMesh[] = [];
  for (const x of [-0.24, -0.15, 0.2]) {
    for (const z of [-0.075, 0.075]) {
      const g = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16);
      wheels.push(at(mesh(g.rotateX(Math.PI / 2)), x, 0.035, z));
    }
  }
  return group(
    merged(wheels, 'carbon'),
    at(box(0.6, 0.025, 0.12, 'carbon'), 0, 0.055, 0),
    at(box(0.42, 0.19, 0.18, 'paint-white'), -0.09, 0.165, 0),
    at(box(0.13, 0.15, 0.17, 'plastic-ink'), 0.225, 0.143, 0),
  );
}

export default function build(): ExhibitModel {
  const { wires, wrapping } = cables();
  const { bands, suspenders } = hangers();
  const { truss, beams, lateral } = deck();
  const parts: Record<string, THREE.Object3D> = {
    ground: ground(),
    caissons: joined(ENDS.flatMap(caisson)),
    piers: joined(ENDS.flatMap(pier)),
    anchorages: group(...ENDS.map(anchorage)),
    eyebars: group(...ENDS.map(eyebars)),
    towers: group(...ENDS.map(tower)),
    saddles: saddles(),
    'cable-wires': wires,
    wrapping,
    bands,
    suspenders,
    trusses: truss,
    'floor-beams': beams,
    'lateral-bracing': lateral,
    roadway: roadway(),
  };

  const lorry = truck();
  const path = (end: number) => steps(0, 11.3, 0.55).map((x) => strand(end * x, [0, 0], CABLE_Z));
  const pull = ENDS.map((end) => ({ points: path(end), flow: new Flow(path(end), 26, 0.05, 'air-cool') }));
  const push = ENDS.map(
    (end) =>
      new Flow(
        [4, 2.5, 0.6, -1, -2.6].map((y): Vec3 => [end * TOWER, y, CABLE_Z]),
        15,
        0.05,
        'air-hot',
      ),
  );

  /** Everything the load moves, with the heights it has at rest. Edge lines are included. */
  let hung: { y: THREE.BufferAttribute; rest: Float32Array }[] | undefined;
  const collect = () =>
    [
      'cable-wires',
      'wrapping',
      'bands',
      'suspenders',
      'trusses',
      'floor-beams',
      'lateral-bracing',
      'roadway',
    ].flatMap((id) => {
      const found: { y: THREE.BufferAttribute; rest: Float32Array }[] = [];
      parts[id].traverse((o) => {
        const y = (o as THREE.Mesh).geometry?.getAttribute('position') as THREE.BufferAttribute | undefined;
        if (!y) return;
        y.setUsage(THREE.DynamicDrawUsage);
        found.push({ y, rest: Float32Array.from(y.array) });
      });
      return found;
    });

  return {
    parts,
    motion: {
      cutaway: true,
      show: ['cable-wires', 'towers', 'piers', 'anchorages', 'trusses'],
      frame: new THREE.Box3(new THREE.Vector3(-12.2, -2.75, -1.55), new THREE.Vector3(12.2, 4.3, 1.55)),
      extras: group(lorry, ...pull.map((p) => p.flow), ...push),
      tick(phase, _, amount) {
        hung ??= collect();
        const x = ((phase * 1.7 + 6.4) % 22.8) - 11.4;
        const give = 0.32 * amount;
        // One table for the whole bridge is far cheaper than the formula at every vertex.
        const table = Float32Array.from({ length: 481 }, (_, i) => drop(i / 20 - 12, x) * give);
        const sink = (at: number) => {
          const f = Math.min(Math.max((at + 12) * 20, 0), 479.999);
          const i = Math.floor(f);
          return table[i] + (table[i + 1] - table[i]) * (f - i);
        };
        for (const { y, rest } of hung) {
          const a = y.array;
          for (let i = 0; i < a.length; i += 3) a[i + 1] = rest[i + 1] - sink(rest[i]);
          y.needsUpdate = true;
        }
        lorry.position.set(x, 1.485 - sink(x), 0.19);
        lorry.rotation.z = -Math.atan((sink(x + 0.2) - sink(x - 0.2)) / 0.4);
        lorry.scale.setScalar(Math.max(Math.min(1, (11.4 - Math.abs(x)) * 2.5), 1e-3));
        for (const { points, flow } of pull) {
          flow.bend(points.map(([px, py, pz]) => new THREE.Vector3(px, py - sink(px), pz)));
          flow.run((phase * 0.05) % 1);
        }
        for (const flow of push) flow.run((phase * 0.08) % 1);
        return 'The truck pulls on the cables (blue). The towers push that load down to rock (red).';
      },
    },
  };
}
