import * as THREE from 'three';
import {
  around, at, ball, block, board, box, circle, coil, disc, facing, gear, group, holed, lathe, lying,
  many, ngon, OPEN, type Point, part as p, panel, pipe, plate, poly, ring, rod, soft, spin,
  type Thing, turn, wire, Z,
} from './kit';

const category = 'Carpentry and Tools';
const mech = 'Mechanical Engineering';
const H = Math.PI / 2;
/** Half a ring with a groove for balls, as a profile to spin. */
const race = (r0: number, r1: number, groove: number, inner: boolean): Point[] => {
  const arc = Array.from({ length: 13 }, (_, i): Point => { const a = -0.9 + (i / 12) * 1.8; return [groove + (inner ? -1 : 1) * 0.25 * Math.cos(a), 0.25 * Math.sin(a)]; });
  const flat = inner ? r1 : r0;
  const back = inner ? r0 : r1;
  return [[back, -0.32], [flat, -0.32], ...arc, [flat, 0.32], [back, 0.32]];
};
/** Rings of thread on a rod. */
const thread = (r: number, y0: number, y1: number, pitch = 0.08) => coil(r, y0, y1, (y1 - y0) / pitch, 0.028);
/** Half of a flat hoop, open on the left. */
const arcShape = (outer: number, inner: number) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, outer, -H - 0.08, H + 0.08, false);
  s.absarc(0, 0, inner, H + 0.08, -H - 0.08, true);
  return s;
};
/** Rings of points between the middle and the edge, so that a flat patch can follow a ball. */
const subdivide = (circleGeo: THREE.BufferGeometry, rings = 6) => {
  const v = circleGeo.getAttribute('position');
  const edge = Array.from({ length: v.count - 1 }, (_, i) => [v.getX(i + 1), v.getY(i + 1)] as const);
  const g = new THREE.RingGeometry(0.001, 1, edge.length - 1, rings);
  const u = g.getAttribute('position');
  for (let i = 0; i < u.count; i++) {
    const [x, y] = edge[i % edge.length];
    const t = Math.max(Math.floor(i / edge.length) / rings, 0.001);
    u.setXYZ(i, x * t, y * t, 1.05);
  }
  return g;
};

export default [
  {
    slug: 'ball-bearing', title: 'Ball bearing', category: mech, article: 'Ball bearing', tint: 'mint', axis: 'z', view: [-44, 16],
    summary: 'Sliding is hard work. Rolling is almost free.',
    what: 'A bearing that uses balls to keep two rings apart. It cuts the friction of a turning shaft and supports its load.',
    motion: {
      title: 'Turn', show: ['outer-ring', 'balls', 'cage', 'inner-ring'],
      text: 'The outer ring is held still and the inner one turns. The balls roll between them, so they travel round at less than half the speed, and the cage goes with them.',
      move: (part, t) => {
        spin(part('inner-ring'), Z, t * 2.4);
        for (const id of ['balls', 'cage']) spin(part(id), Z, t * 2.4 * 0.38);
        return 'The balls roll. Nothing has to slide.';
      },
    },
    parts: [
      p('Outer ring', 'steel', 'Sits still in the machine. Its groove guides the balls.', () => facing(lathe(race(1.12, 1.4, 0.95, false), undefined, OPEN, 80))),
      p('Balls', 'aluminium', 'Roll between the rings, so that nothing has to slide.', () => facing(around(10, () => at(ball(0.235), 0.95, 0, 0))), { count: 10 }),
      p('Cage', 'golden', 'Keeps the balls evenly spaced, so that they never rub each other.', () => facing(group(pipe(1.04, 0.86, 0.17, 0.2), around(10, () => at(ring(0.25, 0.025), 0.95, 0.18, 0))))),
      p('Inner ring', 'steel', 'Grips the shaft and turns with it.', () => facing(lathe(race(0.5, 0.78, 0.95, true), undefined, undefined, 80))),
      p('Shield', 'red', 'Keeps the grease in and the dirt out.', () => facing(pipe(1.13, 0.8, 0.27, 0.31))),
    ],
  },
  {
    slug: 'planetary-gears', title: 'Planetary gears', category: mech, article: 'Epicyclic gearing', tint: 'pink', axis: 'z', view: [-44, 18],
    summary: 'Hold one part still, and the other two swap speed for strength.',
    what: 'A set of gears in which the middles of some, the planets, travel round the middle of another, the sun.',
    motion: {
      title: 'Turn',
      text: 'The ring is held still and the sun gear turns. The planets roll round inside the ring and pull the carrier with them. The sun has 14 teeth and the ring has 42, so the carrier turns four times slower.',
      move: (part, t) => {
        const sun = t * 2;
        for (const id of ['sun-gear', 'sun-shaft']) spin(part(id), Z, sun);
        for (const id of ['carrier', 'planet-gears']) spin(part(id), Z, sun / 4);
        // Seen from the carrier, a planet turns against the sun, tooth for tooth.
        for (const planet of part('planet-gears').children) spin(planet, Z, (-sun * 3) / 4);
        return 'Four turns of the sun gear turn the carrier once.';
      },
    },
    parts: [
      p('Carrier', 'blue', 'Holds the planets together and goes round with them.', () => group(board(holed(circle(0.98), circle(0.16)), -0.42, -0.28, undefined, 0.02), ...[0, 1, 2].map((i) => at(facing(disc(0.09, -0.3, 0.32, 'steel')), 0.82 * Math.cos(i * 2.094 + H), 0.82 * Math.sin(i * 2.094 + H), 0)))),
      p('Ring gear', 'orange', 'Teeth on the inside, wrapped around all the others.', () => board(holed(circle(1.6), gear(42, 1.24, 0.11)), -0.2, 0.2, undefined, 0.02)),
      p('Planet gears', 'yellow', 'Spin by themselves while they travel round the sun.', () => group(...[0, 1, 2].map((i) => at(turn(board(holed(gear(14, 0.41, 0.1), circle(0.1), ...Array.from({ length: 5 }, (_, k) => circle(0.05, 0.24 * Math.cos(k * 1.2566), 0.24 * Math.sin(k * 1.2566)))), -0.18, 0.18, undefined, 0.015), 0, 0, 0.12), 0.82 * Math.cos(i * 2.094 + H), 0.82 * Math.sin(i * 2.094 + H), 0))), { count: 3 }),
      p('Sun gear', 'red', 'The small gear in the middle.', () => group(board(holed(gear(14, 0.41, 0.1), circle(0.14)), -0.18, 0.18, undefined, 0.015))),
      p('Sun shaft', 'steel', 'Often where the power comes in.', () => facing(group(disc(0.135, -0.18, 0.7), disc(0.2, 0.32, 0.38)))),
    ],
  },
  {
    slug: 'hammer', title: 'Hammer', category, article: 'Hammer', tint: 'orange', axis: 'y', view: [28, 14],
    summary: 'A long handle turns a gentle swing into a very sharp stop.',
    what: 'A tool that puts a concentrated force onto a small spot. Most are little more than a weighted head on a handle.',
    parts: [
      p('Handle', 'wood', 'Lengthens your arm, and softens the shock.', () => lathe(soft([[0, -1.9], [0.17, -1.86], [0.2, -1.5], [0.14, -0.8], [0.12, 0.2], [0.13, 0.75], [0.11, 1.2]], 40).concat([[0, 1.2]]))),
      p('Grip', 'rubber', 'Stops it from slipping out of a wet hand.', () => group(lathe([...soft([[0.19, -1.92], [0.23, -1.5], [0.18, -0.85]], 16), [0.15, -0.85], [0.19, -1.5], [0.16, -1.92]] as Point[]), ...[-1.7, -1.5, -1.3, -1.1].map((y) => ring(0.215 - Math.abs(y + 1.55) * 0.04, 0.022, y, 'orange'))), { to: [-0.9, 0.1, 0] }),
      p('Head', 'steel', 'The weight. One end drives nails, and the other pulls them out.', () => group(at(lying(group(lathe([[0, 0.72], [0.23, 0.72], [0.26, 0.68], [0.26, 0.5], [0.17, 0.42], [0.17, 0.2], [0, 0.2]]))), 0, 0.98, 0), board(panel(0.44, 0.44, 0.06, 0, 0.98), -0.19, 0.19, undefined, 0.03), ...[-1, 1].map((z) => { const claw = board(poly([[-0.18, 1.16], [-0.18, 0.86], [-0.55, 0.8], [-0.9, 0.55], [-0.72, 0.88], [-0.5, 1.08]]), 0.025, 0.15, undefined, 0.01); return z > 0 ? claw : at(claw, 0, 0, -0.175); }))),
      p('Wedge', 'golden', 'Knocked into the top of the handle, to spread it and lock the head on.', () => at(disc(0.06, 1.12, 1.27, undefined, 0.09), 0, 0, 0)),
      p('Nail', 'steel', 'What all of this is for.', () => group(disc(0.035, -1.8, -1.1), disc(0.09, -1.1, -1.06), disc(0.001, -1.95, -1.8, undefined, 0.035)).translateX(0.95), { to: [0.5, 0, 0] }),
    ],
  },
  {
    slug: 'screwdriver', title: 'Screwdriver', category, article: 'Screwdriver', tint: 'sun', axis: 'x', view: [26, 22],
    summary: 'Swap the bit, and the same handle fits a different screw.',
    what: 'A tool, either manual or powered, for turning screws. This one has a hollow handle and bits that can be changed.',
    parts: [
      p('Cap', 'black', 'Unscrews to reach the bits inside. It spins under your palm.', () => lying(lathe([[0, -1.75], [0.2, -1.72], [0.31, -1.58], [0.31, -1.42], [0.2, -1.42], [0.2, -1.3], [0, -1.3]]))),
      p('Spare bits', 'steel', 'Different tips, waiting their turn.', () => group(...[0, 1, 2, 3].map((i) => at(lying(group(plate(ngon(6, 0.06), -1.1, -0.65), disc(0.03, -0.65, -0.45, i % 2 ? 'golden' : undefined, 0.02))), 0, 0.11 * Math.cos(i * H), 0.11 * Math.sin(i * H)))), { count: 4, to: [-0.2, 0.75, 0] }),
      p('Handle', 'orange', 'Thick, because a wider grip gives more turning force. It is drawn cut open here.', () => lying(group(lathe([[0.22, -1.4], [0.33, -1.4], [0.35, -0.9], [0.27, -0.45], [0.3, -0.1], [0.24, 0.02], [0.1, 0.02], [0.1, -0.1], [0.22, -0.25]], undefined, OPEN), ...Array.from({ length: 9 }, (_, i) => turn(box(0.05, 0.72, 0.05, 0.335, -0.98, 0, 'black', 0.02), 0, 0.2 + i * 0.52, 0))))),
      p('Shaft', 'steel', 'Carries the twist down to the screw.', () => lying(group(disc(0.075, -0.06, 1.0), pipe(0.12, 0.07, 1.0, 1.3)))),
      p('Magnet', 'red', 'Holds the bit in the shaft, and the screw on the bit.', () => lying(disc(0.065, 1.04, 1.12))),
      p('Bit', 'golden', 'Fits the slot in the head of the screw.', () => lying(group(plate(ngon(6, 0.07), 1.14, 1.42), disc(0.045, 1.42, 1.62), disc(0.045, 1.62, 1.74, undefined, 0.012)))),
      p('Screw', 'steel', 'Turning becomes pulling, along its spiral.', () => lying(group(disc(0.05, 1.78, 1.86, undefined, 0.05), lathe([[0, 1.76], [0.12, 1.76], [0.045, 1.88], [0.04, 2.2], [0, 2.32]]), coil(0.05, 1.92, 2.22, 6, 0.013)))),
    ],
  },
  {
    slug: 'paint-roller', title: 'Paint roller', category, article: 'Paint roller', tint: 'cobalt', axis: 'x', view: [26, 16],
    summary: 'A brush that never has to stop at the end of a stroke.',
    what: 'A tool for painting large flat surfaces quickly. The cover soaks up the paint and passes it on to the wall.',
    parts: [
      p('End cap', 'black', 'Closes the end and lets the roller spin.', () => at(lying(group(disc(0.27, -1.12, -1.02), disc(0.21, -1.02, -0.9))), 0, 1.15, 0)),
      p('Core', 'cardboard', 'A stiff tube that keeps the cover round.', () => at(lying(pipe(0.27, 0.22, -1.0, 1.0)), 0, 1.15, 0)),
      p('Cover', 'yellow', 'Thick pile that holds a lot of paint. It is drawn cut open here.', () => at(lying(group(pipe(0.44, 0.28, -1.0, 0.1, undefined, OPEN), pipe(0.445, 0.28, 0.1, 1.0, 'red', OPEN))), 0, 1.15, 0)),
      p('Cage', 'steel', 'Springy wires that grip the inside of the tube.', () => at(lying(group(disc(0.21, -0.85, -0.8), disc(0.21, 0.8, 0.85), around(6, () => rod([0.2, -0.85, 0], [0.2, 0.85, 0], 0.018)))), 0, 1.15, 0)),
      p('Frame', 'steel', 'One bent rod, from the axle to the handle.', () => wire([[-0.9, 1.15, 0], [0, 1.15, 0], [1.15, 1.15, 0], [1.3, 1.1, 0], [1.3, 0.72, 0], [1.2, 0.6, 0], [0.12, 0.3, 0], [0, 0.18, 0], [0, -0.1, 0]], 0.04), { to: [0.9, 0, 0] }),
      p('Handle', 'orange', 'Has a thread in the end for a long pole.', () => group(lathe([...soft([[0, -1.25], [0.15, -1.22], [0.18, -0.9], [0.13, -0.5], [0.16, -0.1], [0.08, 0.02]], 26), [0, 0.02]] as Point[]), ...[-0.8, -0.68, -0.56, -0.44].map((y) => ring(0.142, 0.022, y, 'black'))), { to: [0.9, -0.55, 0] }),
    ],
  },
  {
    slug: 'tape-measure', title: 'Tape measure', category, article: 'Tape measure', tint: 'sun', axis: 'z', view: [-42, 16],
    summary: 'The slight curve across the steel is what lets it stand out straight.',
    what: 'A long, flexible ruler for measuring lengths, usually a ribbon of cloth, plastic or metal with marks along it.',
    parts: (() => {
      const outline = () => { const s = new THREE.Shape(); s.moveTo(-0.8, -0.85); s.lineTo(0.95, -0.85); s.quadraticCurveTo(1.05, -0.85, 1.05, -0.7); s.lineTo(1.05, -0.1); s.quadraticCurveTo(1.0, 0.95, 0, 0.95); s.quadraticCurveTo(-1.0, 0.95, -1.0, -0.1); s.lineTo(-1.0, -0.65); s.quadraticCurveTo(-1.0, -0.85, -0.8, -0.85); return s; };
      const spiral = (r0: number, r1: number, n: number, z: number, w: number, f?: 'yellow') => { const pts: [number, number][] = Array.from({ length: n * 28 + 1 }, (_, i) => { const t = i / (n * 28); const a = t * n * Math.PI * 2; const r = r0 + (r1 - r0) * t; return [r * Math.cos(a), r * Math.sin(a)]; }); const th = 0.018; return board(poly([...pts, ...pts.slice().reverse().map(([x, y]): Point => { const l = Math.hypot(x, y); return [x * (1 - th / l), y * (1 - th / l)]; })]), z - w / 2, z + w / 2, f); };
      return [
        p('Back case', 'black', 'Half of the shell, with a clip for your belt.', () => group(board(outline(), -0.44, -0.36, undefined, 0.03), box(0.5, 0.9, 0.04, 0, 0.1, -0.52, 'steel', 0.02))),
        p('Spring', 'steel', 'Wound up as you pull, and ready to take the tape back.', () => spiral(0.14, 0.42, 9, 0, 0.4)),
        p('Drum', 'orange', 'The tape is wound around it.', () => facing(group(pipe(0.52, 0.45, -0.24, 0.24), pipe(0.52, 0.12, -0.28, -0.24)))),
        p('Tape', 'yellow', 'Thin steel with marks printed on it.', () => group(spiral(0.55, 0.76, 6, 0, 0.42), box(1.5, 0.02, 0.42, 0.98, -0.72, 0, undefined, 0.005), many(20, (i) => box(0.012, 0.024, i % 5 ? 0.12 : 0.24, 0.32 + i * 0.07, -0.72, i % 5 ? 0.14 : 0.08, 'black', 0.002)))),
        p('Hook', 'steel', 'Slides by its own thickness, so it is right for pushing and for pulling.', () => group(box(0.03, 0.3, 0.42, 1.75, -0.84, 0, undefined, 0.008), box(0.22, 0.025, 0.3, 1.65, -0.7, 0, undefined, 0.008)), { to: [0.5, 0, 0] }),
        p('Front case', 'red', 'Closes the shell.', () => group(board(outline(), 0.36, 0.44, undefined, 0.03), at(facing(disc(0.52, 0.47, 0.5, 'yellow')), 0, 0.08, 0))),
        p('Lock', 'black', 'Presses on the tape and holds it where it is.', () => at(turn(block(0.36, 0.14, 0.34, 0.05), 0, 0, -1.0), 1.0, 0.42, 0), { to: [0.35, 0.45, 0] }),
      ];
    })(),
  },
  {
    slug: 'bolted-joint', title: 'Bolted joint', category: mech, article: 'Bolted joint', tint: 'cobalt', axis: 'y', view: [32, 14],
    summary: 'A bolt is a very stiff spring. Tightening it is stretching it.',
    what: 'One of the most common elements in machines and buildings: a bolt that holds parts together, secured by a matching thread.',
    parts: [
      p('Nut', 'golden', 'Its thread climbs the bolt and squeezes everything together.', () => plate(holed(ngon(6, 0.52), circle(0.27)), -1.02, -0.62, undefined, 0.025)),
      p('Spring washer', 'steel', 'Meant to stop the nut from working loose, though it does little once it is squeezed flat.', () => coil(0.38, -0.54, -0.45, 0.94, 0.05)),
      p('Lower washer', 'aluminium', 'Spreads the pressure of the nut.', () => pipe(0.58, 0.28, -0.38, -0.32)),
      p('Lower plate', 'orange', 'One of the parts being joined.', () => plate(holed(panel(2.3, 1.3, 0.08, 0.45, 0), circle(0.28)), -0.31, -0.02, undefined, 0.015)),
      p('Upper plate', 'blue', 'Friction with the other plate stops them from sliding.', () => plate(holed(panel(2.3, 1.3, 0.08, -0.45, 0), circle(0.28)), 0.02, 0.31, undefined, 0.015)),
      p('Upper washer', 'aluminium', 'Protects the plate while the bolt is turned.', () => pipe(0.58, 0.28, 0.34, 0.4)),
      p('Bolt', 'steel', 'Stretched a little when it is tight, which is what holds the joint.', () => group(disc(0.23, -1.35, 0.45), thread(0.235, -1.32, -0.2), plate(ngon(6, 0.5), 0.42, 0.75, undefined, 0.03)), { to: [0, 1.1, 0] }),
    ],
  },
  {
    slug: 'hinge', title: 'Hinge', category: mech, article: 'Hinge', tint: 'lilac', axis: 'x', view: [30, 18],
    summary: 'Two plates and a pin. Every door you know depends on it.',
    what: 'A bearing that joins two solid objects and lets them turn against each other about one line, usually through a limited angle.',
    parts: (() => {
      const leaf = (s: number, n: number[]) => group(board(holed(panel(1.05, 2.4, 0.08, 0.68 * s, 0), ...[-0.85, 0, 0.85].flatMap((y, i) => [circle(0.09, (i % 2 ? 0.9 : 0.6) * s, y)])), -0.05, 0.05, undefined, 0.01), ...n.map((k) => pipe(0.17, 0.09, -1.2 + k * 0.48 + 0.01, -1.2 + (k + 1) * 0.48 - 0.01)), ...n.map((k) => box(0.12, 0.46, 0.1, 0.16 * s, -0.96 + k * 0.48, 0, undefined, 0.01)));
      return [
        p('Frame screws', 'steel', 'Fix one leaf to the door frame.', () => group(...[-0.85, 0, 0.85].map((y, i) => at(facing(group(disc(0.05, 0.02, 0.08, undefined, 0.1), disc(0.045, -0.4, 0.05), coil(0.045, -0.38, -0.05, 6, 0.012))), i % 2 ? -0.9 : -0.6, y, 0))), { count: 3, to: [-0.3, 0, 1.0] }),
        p('Fixed leaf', 'golden', 'Stays on the frame. Its loops hold the pin.', () => leaf(-1, [0, 2, 4])),
        p('Pin', 'steel', 'The line that everything turns about.', () => group(disc(0.08, -1.25, 1.24), disc(0.17, 1.22, 1.3), at(ball(0.13), 0, 1.36, 0), at(ball(0.12), 0, -1.28, 0)), { to: [0, 1.5, 0] }),
        p('Moving leaf', 'red', 'Swings with the door. Its loops fit between the others.', () => leaf(1, [1, 3])),
        p('Door screws', 'steel', 'Fix the other leaf to the door.', () => group(...[-0.85, 0, 0.85].map((y, i) => at(facing(group(disc(0.05, 0.02, 0.08, undefined, 0.1), disc(0.045, -0.4, 0.05), coil(0.045, -0.38, -0.05, 6, 0.012))), i % 2 ? 0.9 : 0.6, y, 0))), { count: 3, to: [0.3, 0, 1.0] }),
      ];
    })(),
  },
  {
    slug: 'spirit-level', title: 'Spirit level', category, article: 'Spirit level', tint: 'mint', axis: 'y', view: [24, 20],
    summary: 'The bubble always finds the highest point. The tube is bent so there is only one.',
    what: 'A tool that shows whether a surface is level or upright. Its name comes from the alcohol, or spirit, in the tube.',
    parts: (() => {
      const vial = (f?: 'plastic-tube') => lying(group(disc(0.09, -0.26, 0.26, f)));
      return [
        p('Body', 'yellow', 'Straight and stiff, with two flat edges.', () => board(holed(panel(3.6, 0.62, 0.05), panel(0.7, 0.36, 0.05, 0, 0.14), circle(0.2, -1.2, 0), circle(0.2, 1.2, 0)), -0.14, 0.14, undefined, 0.02)),
        p('Liquid', 'green', 'Coloured alcohol. It flows easily and does not freeze.', () => at(vial(), 0, 0.12, 0), { to: [0, 0.7, 0] }),
        p('Bubble', 'white', 'Floats to the top of the curve.', () => at(ball(0.07, undefined, 1.6, 0.6, 0.8), 0, 0.185, 0.03), { to: [0, 0.98, 0] }),
        p('Vial', 'plastic-tube', 'A sealed tube, very slightly bent, with two lines in the middle.', () => at(group(lying(pipe(0.115, 0.095, -0.3, 0.3)), ...[-0.12, 0.12].map((x) => at(lying(pipe(0.118, 0.113, -0.008, 0.008, 'black')), x, 0, 0))), 0, 0.12, 0), { to: [0, 1.25, 0] }),
        p('Upright vials', 'green', 'Turned the other way, for walls and posts.', () => group(...[-1.2, 1.2].map((x) => at(facing(group(pipe(0.2, 0.15, -0.16, 0.16, 'black'), disc(0.15, -0.05, 0.05, 'white'), at(lying(turn(group(disc(0.05, -0.13, 0.13)), 0, 0, H)), 0, 0.07, 0))), x, 0, 0))), { count: 2, to: [0, 0, 1.0] }),
        p('End caps', 'black', 'Save the corners when it falls.', () => group(...[-1.84, 1.84].map((x) => box(0.12, 0.7, 0.36, x, 0, 0, undefined, 0.04))), { count: 2, to: [0, -0.7, 0] }),
      ];
    })(),
  },
  {
    slug: 'magnifying-glass', title: 'Magnifying glass', category: 'Science', article: 'Magnifying glass', tint: 'sky', axis: 'z', view: [-38, 16],
    summary: 'It does not make things bigger. It lets your eye come closer.',
    what: 'A lens that bulges outwards, usually set in a frame with a handle, used to give a larger image of an object.',
    parts: [
      p('Back rim', 'golden', 'Half of the frame, with a ledge for the lens.', () => at(facing(pipe(0.98, 0.84, -0.12, 0)), 0, 0.7, 0)),
      p('Lens', 'sky', 'Thick in the middle, so that it bends the light inwards.', () => at(facing(lathe([...Array.from({ length: 14 }, (_, i): Point => { const r = (i / 13) * 0.88; return [r, -0.16 * (1 - (r / 0.9) ** 2) - 0.02]; }), ...Array.from({ length: 14 }, (_, i): Point => { const r = (1 - i / 13) * 0.88; return [r, 0.16 * (1 - (r / 0.9) ** 2) + 0.02]; })], 'plastic-tube')), 0, 0.7, 0)),
      p('Front rim', 'golden', 'Screws on, and closes the lens in.', () => at(facing(pipe(1.0, 0.84, 0.02, 0.13)), 0, 0.7, 0)),
      p('Collar', 'steel', 'Joins the handle to the frame.', () => group(disc(0.07, -0.55, -0.24), pipe(0.14, 0.05, -0.62, -0.45)), { to: [0, -0.2, 0] }),
      p('Handle', 'wood-dark', 'Keeps your fingers off the glass.', () => group(lathe([...soft([[0, -2.1], [0.14, -2.07], [0.19, -1.7], [0.13, -1.1], [0.14, -0.62]], 26), [0, -0.62]] as Point[]), ring(0.135, 0.02, -0.72, 'golden')), { to: [0, -0.6, 0] }),
    ],
  },
  {
    slug: 'microscope', title: 'Microscope', category: 'Science', article: 'Optical microscope', tint: 'lilac', axis: 'y', view: [38, 12],
    summary: 'One lens makes a large image. A second one looks at it.',
    what: 'A microscope that uses visible light and a system of lenses to make magnified images of small objects.',
    parts: [
      p('Base', 'black', 'Heavy, so that the image does not shake.', () => plate(panel(1.4, 1.7, 0.3), -1.7, -1.45, undefined, 0.03)),
      p('Lamp', 'yellow', 'Lights the sample from below.', () => at(group(disc(0.26, -1.45, -1.2, 'grey'), at(ball(0.17, undefined, 1, 0.5, 1), 0, -1.2, 0)), 0, 0, 0.35)),
      p('Condenser', 'steel', 'Gathers the light onto one small spot.', () => at(group(disc(0.2, -0.95, -0.75, undefined, 0.13), pipe(0.24, 0.18, -1.0, -0.92)), 0, 0, 0.35)),
      p('Stage', 'black', 'A flat table with a hole for the light.', () => group(plate(holed(panel(1.15, 1.05, 0.08, 0, -0.3), circle(0.13, 0, -0.35)), -0.68, -0.6), ...[-1, 1].map((x) => box(0.05, 0.02, 0.5, 0.33 * x, -0.57, 0.28, 'steel', 0.008)))),
      p('Slide', 'sky', 'A thin slice of the sample, between two pieces of glass.', () => at(group(box(0.85, 0.025, 0.28, 0, -0.545, 0, 'plastic-tube', 0.005), disc(0.08, -0.53, -0.515, 'pink')), 0, 0, 0.35)),
      p('Objectives', 'golden', 'Lenses of different strength on a turret that rotates.', () => at(group(disc(0.27, 0.05, 0.16, 'steel'), ...[0, 1, 2].map((i) => { const a = i * 2.094 + H; return at(turn(group(disc(0.09, -0.22, 0.05, 'steel'), pipe(0.095, 0.06, -0.12, -0.07), disc(0.05, -0.3 + i * 0.04, -0.2, 'steel', 0.09)), -0.35 * Math.sin(a), 0, 0.35 * Math.cos(a)), 0.16 * Math.cos(a), 0, 0.16 * Math.sin(a)); })), 0, 0, 0.35), { count: 3 }),
      p('Arm', 'white', 'Holds the lenses straight above the stage. It is where you carry it.', () => group(turn(board(poly([[-0.75, -1.45], [-0.35, -1.45], [-0.38, -0.5], [-0.42, 0.3], [0.4, 0.3], [0.4, 0.62], [-0.55, 0.62], [-0.78, 0.35]]), -0.17, 0.17, undefined, 0.04), 0, -H, 0), ...[-1, 1].map((x) => at(lying(group(disc(0.19, 0.18, 0.3, 'black'), disc(0.11, 0.3, 0.38, 'steel'))).rotateZ(x > 0 ? 0 : Math.PI), 0, -0.95, -0.52))), { to: [-1.3, 0.2, 0] }),
      p('Tube and eyepiece', 'black', 'The lens you look through. It magnifies the image once more.', () => at(turn(group(disc(0.2, 0, 0.3, 'white'), disc(0.13, 0.3, 0.85), pipe(0.17, 0.1, 0.85, 1.08), disc(0.1, 1.0, 1.03, 'sky')), -0.45, 0, 0), 0, 0.62, 0.35)),
    ],
  },
  {
    slug: 'telescope', title: 'Telescope', category: 'Science', article: 'Refracting telescope', tint: 'cobalt', axis: 'x', view: [28, 14],
    summary: 'The big lens at the front is there to collect light, more than to enlarge.',
    what: 'A telescope that forms its image with a lens at the front. The design was first used in spyglasses and in astronomy.',
    parts: (() => {
      const up = (o: THREE.Object3D) => at(lying(o), 0, 0.75, 0);
      return [
        p('Eyepiece', 'black', 'A small, strong lens. It enlarges the image.', () => up(group(pipe(0.12, 0.08, -1.95, -1.7), disc(0.08, -1.85, -1.81, 'sky')))),
        p('Focuser', 'steel', 'Moves the eyepiece in and out until the view is sharp.', () => up(group(pipe(0.1, 0.075, -1.72, -1.2), pipe(0.2, 0.1, -1.3, -1.15), at(facing(group(disc(0.03, -0.28, 0.28), disc(0.09, 0.22, 0.3, 'black'), disc(0.09, -0.3, -0.22, 'black'))), 0.14, -1.3, 0)))),
        p('Baffles', 'black', 'Rings that stop stray light from reaching your eye.', () => up(group(pipe(0.23, 0.12, -0.6, -0.57), pipe(0.23, 0.15, 0, 0.03), pipe(0.23, 0.18, 0.55, 0.58))), { count: 3 }),
        p('Tube', 'white', 'Holds the lenses in line. It is drawn cut open here.', () => up(group(pipe(0.26, 0.235, -1.15, 1.15, undefined, OPEN), pipe(0.275, 0.235, -1.15, -1.05, 'red', OPEN), pipe(0.275, 0.235, 1.05, 1.15, 'red', OPEN))), { to: [0, 1.05, 0] }),
        p('Main lens', 'sky', 'Bends the light so that it meets near the eyepiece.', () => up(lathe([[0, 1.1], [0.15, 1.12], [0.24, 1.17], [0.24, 1.2], [0.15, 1.25], [0, 1.27]]))),
        p('Dew shield', 'black', 'Shades the lens and keeps it dry.', () => up(pipe(0.32, 0.28, 1.15, 1.75))),
        p('Mount', 'golden', 'Lets the tube turn and tilt smoothly.', () => group(at(lying(pipe(0.31, 0.262, -0.1, 0.1)), 0, 0.75, 0), box(0.12, 0.28, 0.2, 0, 0.32, 0), disc(0.16, 0.08, 0.2)), { to: [0, -0.35, 0] }),
        p('Tripod', 'wood', 'Three legs, since three always stand steady.', () => group(disc(0.2, 0, 0.08, 'black'), ...[0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return group(rod([0.13 * Math.cos(a), 0.02, 0.13 * Math.sin(a)], [0.95 * Math.cos(a), -1.75, 0.95 * Math.sin(a)], 0.055), at(ball(0.07, 'black'), 0.95 * Math.cos(a), -1.75, 0.95 * Math.sin(a))); })), { count: 3, to: [0, -0.7, 0] }),
      ];
    })(),
  },
  {
    slug: 'compass', title: 'Compass', category: 'Science', article: 'Compass', tint: 'tomato', axis: 'y', view: [30, 26],
    summary: 'The whole Earth is a magnet, and this is a very small one.',
    what: 'A device that shows directions. It usually has a magnetic needle that turns until it lines up with magnetic north.',
    parts: [
      p('Case', 'golden', 'Metal that is not magnetic, so that it leaves the needle alone.', () => group(lathe([[0, -0.4], [1.05, -0.4], [1.2, -0.3], [1.2, 0.12], [1.1, 0.12], [1.1, -0.24], [0, -0.24]]), at(turn(ring(0.17, 0.035), H, 0, 0), 0, -0.1, -1.38), box(0.12, 0.14, 0.14, 0, -0.1, -1.24))),
      p('Dial', 'white', 'Marks the four directions, and the angles between them.', () => group(disc(1.08, -0.22, -0.17), around(36, () => box(0.1, 0.01, 0.015, 0.98, -0.165, 0, 'black', 0.002)), around(4, () => plate(poly([[0.1, -0.09], [0.82, 0], [0.1, 0.09]]), -0.17, -0.155, 'blue')), plate(poly([[-0.09, 0.1], [0, 0.82], [0.09, 0.1]]), -0.165, -0.15, 'red'))),
      p('Pivot', 'steel', 'A sharp point, so that almost nothing holds the needle back.', () => disc(0.05, -0.16, 0.0, undefined, 0.008)),
      p('Needle', 'red', 'A thin magnet. Its coloured end swings to the north.', () => turn(group(plate(poly([[-0.1, 0], [0, 0.88], [0.1, 0]]), 0, 0.025), plate(poly([[0.1, 0], [0, -0.88], [-0.1, 0]]), 0, 0.025, 'white'), disc(0.07, -0.01, 0.05, 'golden')), 0, -0.42, 0)),
      p('Glass', 'plastic-tube', 'Keeps the wind and the rain off.', () => lathe([[0, 0.17], [0.8, 0.14], [1.09, 0.1], [1.09, 0.07], [0, 0.13]])),
      p('Bezel', 'golden', 'A ring that turns, to mark the way you want to go.', () => group(pipe(1.24, 1.02, 0.12, 0.22), around(40, () => box(0.03, 0.09, 0.05, 1.24, 0.17, 0, undefined, 0.01)), box(0.12, 0.02, 0.05, 1.12, 0.225, 0, 'red', 0.005))),
    ],
  },
  {
    slug: 'globe', title: 'Globe', category: 'Science', article: 'Globe', tint: 'leaf', axis: 'y', view: [30, 12],
    summary: 'The only map that does not have to lie about shapes.',
    what: 'A model of the Earth, or of another body, in the shape of a ball. Unlike a flat map, it does not distort what it shows.',
    parts: (() => {
      const tilt = -0.41;
      const lands = [[0.9, 0.5, 0.5], [0.75, 0.9, 0.35], [0.1, 0.95, 0.42], [-0.35, 0.8, 0.3], [2.4, 0.75, 0.45], [2.1, 1.05, 0.32], [2.6, -0.2, 0.38], [2.55, 0.25, 0.25], [4.0, 0.3, 0.5], [4.4, 0.85, 0.55], [3.7, 0.8, 0.4], [4.1, -0.25, 0.3], [5.3, 0.75, 0.4], [5.5, -0.45, 0.32]] as const;
      const land = ([lon, lat, size]: readonly [number, number, number]) => { const g = new THREE.CircleGeometry(size, 40); const v = g.getAttribute('position'); const w = new THREE.Vector3(); for (let i = 0; i < v.count; i++) { const a = Math.atan2(v.getY(i), v.getX(i)); const k = 1 + 0.2 * Math.sin(3 * a + lon * 5) + 0.1 * Math.sin(5 * a + lat * 9); v.setXYZ(i, v.getX(i) * k, v.getY(i) * k, 1.05); } const fine = subdivide(g); const u = fine.getAttribute('position'); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-lat, lon, 0, 'YXZ')); for (let i = 0; i < u.count; i++) { w.fromBufferAttribute(u, i).setLength(1.012).applyQuaternion(q); u.setXYZ(i, w.x, w.y, w.z); } fine.computeVertexNormals(); return new THREE.Mesh(fine); };
      return [
        p('Base', 'wood', 'Keeps the ball from rolling away.', () => group(lathe([[0, -1.75], [0.72, -1.75], [0.74, -1.65], [0.5, -1.56], [0.16, -1.5], [0.12, -1.3], [0, -1.3]]))),
        p('Meridian', 'golden', 'An arc that holds both ends of the axis.', () => group(turn(board(arcShape(1.2, 1.1), -0.03, 0.03, undefined, 0.01), 0, 0, tilt))),
        p('Axis', 'steel', 'The line the Earth spins about. It leans, which gives us seasons.', () => turn(disc(0.025, -1.2, 1.2), 0, 0, tilt), { to: [1.9, 0.2, 0] }),
        p('Oceans', 'blue', 'Most of the surface.', () => turn(ball(1.0), 0, 0, tilt), { to: [0, 1.0, 0] }),
        p('Land', 'green', 'Printed on strips of paper that are cut to fit a ball. Shapes here are simplified.', () => turn(group(...lands.map((l) => land(l))), 0, 0, tilt), { to: [0, 3.2, 0] }),
      ];
    })(),
  },
  {
    slug: 'thermometer', title: 'Thermometer', category: 'Science', article: 'Mercury-in-glass thermometer', tint: 'pink', axis: 'z', view: [-32, 12],
    summary: 'A little metal that swells when it is warm, in a very narrow tube.',
    what: 'A thermometer that shows the temperature by the way liquid mercury expands and contracts.',
    parts: [
      p('Board', 'wood', 'Holds the tube straight, and hangs on the wall.', () => board(holed(panel(1.1, 3.6, 0.3), circle(0.07, 0, 1.62)), -0.2, -0.08, undefined, 0.02)),
      p('Scale', 'white', 'Lines that turn a height into a temperature.', () => group(board(panel(0.86, 2.7, 0.1, 0, 0.12), -0.07, -0.04), many(26, (i) => box(i % 5 ? 0.14 : 0.24, 0.018, 0.01, i % 5 ? 0.23 : 0.28, -0.95 + i * 0.09, -0.035, 'black', 0.002)), many(6, (i) => box(0.12, 0.08, 0.01, -0.28, -0.95 + i * 0.45, -0.035, 'red', 0.004)))),
      p('Mercury', 'steel', 'A liquid metal. It takes up more space as it warms.', () => group(at(ball(0.135, undefined, 1, 1.35, 1), 0, -1.35, 0.08), at(disc(0.032, -1.25, 0.45), 0, 0, 0.08))),
      p('Glass tube', 'plastic-tube', 'The bore is very fine, so that a small change moves a long way.', () => at(group(lathe([[0, -1.6], [0.12, -1.56], [0.18, -1.4], [0.16, -1.2], [0.09, -1.05], [0.09, 1.3], [0.05, 1.38], [0, 1.4]])), 0, 0, 0.08)),
      p('Clips', 'golden', 'Hold the tube without squeezing it.', () => group(...[-0.8, 1.05].map((y) => group(at(pipe(0.125, 0.1, y - 0.05, y + 0.05), 0, 0, 0.08), box(0.36, 0.1, 0.02, 0, y, -0.02, undefined, 0.006)))), { count: 2 }),
    ],
  },
] satisfies Thing[];
