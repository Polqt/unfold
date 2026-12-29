import * as THREE from 'three';
import type { Finish } from '../engine/finishes';
import { mesh } from '../engine/geometry';
import {
  around, at, ball, block, board, box, circle, disc, facing, group, lathe, lying, many, OPEN, type Point, part as p,panel, 
  pipe, poly, ring, rod, shell, soft, type Thing, turn, wire,
} from './kit';

const category = 'Everyday Objects';
const music = 'Musical Instruments';
const H = Math.PI / 2;
type V = [number, number, number];
/** The curve on which two dumbbell-shaped covers meet: the seam of a baseball or tennis ball. */
const seam = (r: number, n = 48): V[] =>
  Array.from({ length: n }, (_, i): V => {
    const [t, a] = [(i / n) * Math.PI * 2, 0.44];
    const v = new THREE.Vector3((1 - a) * Math.sin(t) + a * Math.sin(3 * t), (1 - a) * Math.cos(t) - a * Math.cos(3 * t), 2 * Math.sqrt(a * (1 - a)) * Math.cos(2 * t));
    return v.normalize().multiplyScalar(r).toArray() as V;
  });
/** Points spread evenly over a ball. */
const spread = (n: number): THREE.Vector3[] =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * i + 1) / n;
    const a = i * 2.39996;
    return new THREE.Vector3(Math.sqrt(1 - y * y) * Math.cos(a), y, Math.sqrt(1 - y * y) * Math.sin(a));
  });
/** A patch lying on a ball at a given direction. */
const patch = (v: THREE.Vector3, r: number, size: number, finish: Finish, sides = 20) => {
  const g = new THREE.CylinderGeometry(size, size, 0.035, sides).translate(0, r, 0);
  const to = v.clone().normalize();
  return mesh(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to)), finish);
};
/** A five-sided patch bent to follow the ball. */
const pentagon = (v: THREE.Vector3, r: number, size: number) => {
  const g = new THREE.RingGeometry(0.001, size, 5, 6).translate(0, 0, r);
  const at = g.getAttribute('position');
  const w = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    w.fromBufferAttribute(at, i).setLength(r);
    at.setXYZ(i, w.x, w.y, w.z);
  }
  g.computeVertexNormals();
  return mesh(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.clone().normalize())), 'black');
};
/** The twelve corners of an icosahedron, turned so that two of them face the front left. */
const ico = (() => {
  const f = (1 + Math.sqrt(5)) / 2;
  return [-1, 1].flatMap((a) => [-f, f].flatMap((b) => [new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a)])).map((v) => v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 4));
})();
/** Whether a direction lies in the quarter that is cut away. */
const cutaway = (v: { x: number; z: number }, slack = 0) => v.x > -slack && v.z > -slack;

export default [
  {
    slug: 'football', title: 'Football', category, article: 'Ball (association football)', tint: 'leaf', axis: 'x', view: [20, 18],
    summary: 'Flat patches of cover, pulled round by the air inside.',
    what: 'The ball of association football. Its roundness, size, mass and material are set down in the laws of the game.',
    parts: [
      p('Panels', 'white', 'The outer cover, cut in flat pieces and joined into a ball.', () => group(shell(1.3, 1.24), ...ico.filter((v) => !cutaway(v, 0.35)).map((v) => pentagon(v, 1.32, 0.42)))),
      p('Lining', 'cream', 'Layers of cloth that stop the ball stretching out of shape.', () => shell(1.22, 1.17)),
      p('Bladder', 'orange', 'An airtight bag that holds the pressure.', () => group(ball(1.13), at(disc(0.09, 1.1, 1.2, 'black'), 0, 0, 0))),
    ],
  },
  {
    slug: 'baseball', title: 'Baseball', category, article: 'Baseball (ball)', tint: 'tomato', axis: 'x', view: [22, 18],
    summary: 'A small bouncy heart buried under a great deal of yarn.',
    what: 'The ball used in baseball: a centre of rubber or cork, wrapped in yarn and covered in white hide.',
    parts: [
      p('Cover', 'white', 'Hide in two matching pieces, held by red stitches that the pitcher grips.', () => group(shell(1.3, 1.22), ...seam(1.31, 96).filter((v) => !cutaway({ x: v[0], z: v[2] }, 0.06)).map((v) => at(ball(0.035, 'red'), ...v)))),
      p('Outer yarn', 'cream', 'Wound tight to give the ball its size and its firmness.', () => group(shell(1.21, 0.86), ...[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((y) => lathe(Array.from({ length: 8 }, (_, i): Point => { const a = (i / 8) * Math.PI * 2; const R = Math.sqrt(1.21 ** 2 - y * y); return [R + 0.02 * Math.cos(a), y + 0.02 * Math.sin(a)]; }), 'white', OPEN)))),
      p('Inner yarn', 'grey', 'A coarser winding close to the centre.', () => shell(0.85, 0.52)),
      p('Core', 'red', 'Rubber or cork. It gives the ball its bounce.', () => ball(0.5)),
    ],
  },
  {
    slug: 'golf-ball', title: 'Golf ball', category, article: 'Golf ball', tint: 'mint', axis: 'x', view: [22, 18],
    summary: 'The dents are not decoration. A smooth ball would fly much less far.',
    what: 'A ball designed for golf. The rules limit its mass, its smallest size, and how fast and how far it may go.',
    parts: [
      p('Dimpled cover', 'white', 'The dimples stir the air close to the ball, which cuts the drag.', () => group(shell(1.3, 1.2), ...spread(260).filter((v) => !cutaway(v, 0.03)).map((v) => patch(v, 1.284, 0.072, 'grey', 14)))),
      p('Mantle', 'sky', 'A layer that passes the hit on to the core.', () => shell(1.19, 0.98)),
      p('Core', 'orange', 'Rubber that squashes, and springs back to throw the ball forwards.', () => ball(0.97)),
    ],
  },
  {
    slug: 'tennis-ball', title: 'Tennis ball', category, article: 'Tennis ball', tint: 'cobalt', axis: 'x', view: [24, 18],
    summary: 'A hollow rubber ball in a fuzzy coat. The fuzz is there to slow it down.',
    what: 'A small hollow ball covered in fibrous felt, which changes the way it flies. In professional play it is fluorescent yellow.',
    parts: [
      p('Felt', 'felt', 'Grips the air and the strings.', () => shell(1.3, 1.2)),
      p('Seam', 'white', 'The glued line between the two pieces of felt.', () => { const pts = seam(1.3, 96); const runs: V[][] = [[]]; for (const v of [...pts, ...pts]) { if (cutaway({ x: v[0], z: v[2] }, 0.03)) { if (runs.at(-1)?.length) runs.push([]); } else runs.at(-1)?.push(v); } return group(...runs.slice(1, -1).filter((r) => r.length > 3).map((r) => wire(r, 0.04))); }),
      p('Rubber shell', 'rubber', 'Two halves joined into one hollow ball. This is the bounce.', () => shell(1.19, 1.0)),
    ],
  },
  {
    slug: 'skateboard', title: 'Skateboard', category, article: 'Skateboard', tint: 'pink', axis: 'y', view: [28, 22],
    summary: 'Lean, and the wheels turn towards you. That is the whole steering system.',
    what: 'A maple plywood deck with plastic wheels fixed underneath by a pair of trucks. The rider pushes off with one foot.',
    parts: (() => {
      const each = (make: () => THREE.Object3D) => group(at(make(), -1.05, 0, 0), at(turn(make(), 0, Math.PI, 0), 1.05, 0, 0));
      /** A long board with round, turned up ends, laid out of narrow strips. */
      const curl = (y: number, h: number, w: number) =>
        many(121, (i) => {
          const x = -2 + i / 30;
          const up = Math.max(Math.abs(x) - 1.3, 0);
          const end = Math.max(Math.abs(x) - 1.55, 0);
          const strip = block(0.05, h, 2 * w * Math.sqrt(Math.max(0.25 - end * end, 0.01)), 0.004);
          return turn(at(strip, x, y + 0.42 * up ** 1.6, 0), 0, 0, Math.atan(Math.sign(x) * 0.67 * up ** 0.6));
        });
      return [
        p('Wheels', 'yellow', 'Hard plastic that grips, and swallows small stones.', () => each(() => group(...[-1, 1].map((z) => at(turn(pipe(0.23, 0.09, -0.13, 0.13), H, 0, 0), 0, 0.23, 0.42 * z)))), { count: 4 }),
        p('Bearings', 'steel', 'Two in each wheel, so that it keeps on rolling.', () => each(() => group(...[-1, 1].map((z) => at(turn(pipe(0.1, 0.04, -0.15, 0.15), H, 0, 0), 0, 0.23, 0.42 * z)))), { count: 8 }),
        p('Trucks', 'aluminium', 'Axles that swing towards the side you lean on.', () => each(() => group(turn(at(disc(0.035, -0.62, 0.62), 0, 0.23, 0), H, 0, 0), at(box(0.2, 0.18, 0.5, 0, 0, 0, undefined, 0.06), 0, 0.26, 0), box(0.5, 0.05, 0.36, 0.05, 0.5, 0), rod([0.05, 0.26, 0], [0.12, 0.5, 0], 0.09))), { count: 2 }),
        p('Bushings', 'red', 'Rubber rings that push the board level again.', () => each(() => at(disc(0.11, 0.34, 0.46), 0.1, 0, 0)), { count: 4 }),
        p('Deck', 'wood', 'Thin layers of maple, glued and pressed into a curve.', () => curl(0.57, 0.08, 1)),
        p('Grip tape', 'black', 'Sandpaper that holds on to your shoes.', () => curl(0.62, 0.02, 0.97)),
      ];
    })(),
  },
  {
    slug: 'dumbbell', title: 'Dumbbell', category, article: 'Dumbbell', tint: 'lilac', axis: 'x', view: [32, 20],
    summary: 'Weight with a handle. Everything else is about it not falling off.',
    what: 'A free weight used in training, held one in a hand and often used in pairs.',
    parts: [
      p('Left collar', 'steel', 'Screws up against the plates.', () => lying(group(pipe(0.24, 0.13, -1.55, -1.38), ...[0, 1, 2].map((i) => turn(box(0.62, 0.14, 0.12, 0, -1.46, 0), 0, i * 1.047, 0))))),
      p('Left plates', 'red', 'Add or remove them to change the weight.', () => lying(group(pipe(0.6, 0.13, -1.36, -1.18, 'blue'), pipe(0.8, 0.13, -1.16, -0.92), pipe(0.62, 0.55, -0.93, -0.9, 'white'))), { count: 2 }),
      p('Bar', 'steel', 'The part you hold, roughened for grip.', () => lying(group(disc(0.12, -1.75, 1.75), disc(0.17, -0.7, 0.7, 'black'), ...[-1.7, -1.6, 1.6, 1.7].map((y) => ring(0.12, 0.02, y)), pipe(0.26, 0.12, -0.88, -0.78), pipe(0.26, 0.12, 0.78, 0.88)))),
      p('Right plates', 'red', 'The same weight again, so that the bar stays level.', () => lying(group(pipe(0.8, 0.13, 0.92, 1.16), pipe(0.6, 0.13, 1.18, 1.36, 'blue'), pipe(0.62, 0.55, 0.9, 0.93, 'white'))), { count: 2 }),
      p('Right collar', 'steel', 'Locks the other end.', () => lying(group(pipe(0.24, 0.13, 1.38, 1.55), ...[0, 1, 2].map((i) => turn(box(0.62, 0.14, 0.12, 0, 1.46, 0), 0, i * 1.047, 0))))),
    ],
  },
  {
    slug: 'dart', title: 'Dart', category, article: 'Darts', tint: 'sun', axis: 'x', view: [26, 18],
    summary: 'Heavy at the front, feathery at the back, so it always lands point first.',
    what: 'A small, sharp projectile thrown by hand at a round board, where different areas score different points.',
    parts: [
      p('Flight', 'red', 'Four thin wings that keep the tail behind the point.', () => lying(group(...[0, 1, 2, 3].map((i) => turn(board(poly([[0.03, -2], [0.42, -2.05], [0.5, -1.8], [0.42, -1.4], [0.03, -1.15]]), -0.01, 0.01, i % 2 ? 'yellow' : undefined), 0, i * H + 0.78, 0))))),
      p('Shaft', 'blue', 'Holds the flight well back from the hand.', () => lying(lathe([[0, -1.6], [0.05, -1.6], [0.05, -1.2], [0.09, -1.0], [0.09, -0.6], [0, -0.6]]))),
      p('Barrel', 'golden', 'The heavy part. The grooves are for your fingers.', () => lying(group(lathe([[0, -0.6], [0.11, -0.6], [0.15, -0.3], [0.15, 0.5], [0.07, 0.8], [0, 0.8]]), ...Array.from({ length: 8 }, (_, i) => ring(0.15, 0.018, -0.25 + i * 0.1, 'black'))))),
      p('Point', 'steel', 'Sticks in the board.', () => lying(lathe([[0, 0.75], [0.05, 0.75], [0.05, 1.5], [0, 2]]))),
    ],
  },
  {
    slug: 'table-tennis-racket', title: 'Table tennis racket', category, article: 'Table tennis racket', tint: 'cobalt', axis: 'z', view: [-48, 14],
    summary: 'Wood for speed, sponge for time, rubber for spin.',
    what: 'The main equipment of a table tennis player. Unlike other rackets it has a solid face, with no strings.',
    parts: (() => {
      const cover = (z: number) =>
        board(poly(Array.from({ length: 41 }, (_, i): Point => {
          const a = -0.98 + (i / 40) * (Math.PI + 1.96);
          return [1.12 * Math.cos(a), 0.55 + 1.16 * Math.sin(a)];
        })), z, z + 0.05);
      return [
        p('Back rubber', 'black', 'The other face, in another colour so that your opponent can tell.', () => cover(-0.18)),
        p('Back sponge', 'yellow', 'Holds the ball a moment longer.', () => cover(-0.12)),
        p('Back handle', 'wood-dark', 'One half of the grip.', () => board(poly([[-0.15, -0.55], [0.15, -0.55], [0.2, -1.6], [-0.2, -1.6]]), -0.2, -0.05, undefined, 0.03)),
        p('Blade', 'wood', 'Thin wood. A stiffer one plays faster.', () => group(board(circle(1.18, 0, 0.55), -0.05, 0.05), board(poly([[-0.62, -0.42], [0.62, -0.42], [0.15, -0.75], [0.17, -1.58], [-0.17, -1.58], [-0.15, -0.75]]), -0.05, 0.05))),
        p('Front handle', 'wood-dark', 'The other half of the grip.', () => board(poly([[-0.15, -0.55], [0.15, -0.55], [0.2, -1.6], [-0.2, -1.6]]), 0.05, 0.2, undefined, 0.03)),
        p('Front sponge', 'yellow', 'A springy layer that throws the ball back.', () => cover(0.06)),
        p('Front rubber', 'red', 'Sticky enough to set the ball spinning.', () => cover(0.12)),
      ];
    })(),
  },
  {
    slug: 'drum', title: 'Drum', category: music, article: 'Drum', tint: 'tomato', axis: 'y', view: [28, 20],
    summary: 'A skin pulled tight over an empty box. The emptiness matters.',
    what: 'A percussion instrument with at least one skin stretched over a shell, struck with the hands or with a mallet.',
    parts: [
      p('Lower hoop', 'steel', 'Pulls the lower skin tight.', () => pipe(1.4, 1.3, -0.72, -0.56)),
      p('Lower skin', 'white', 'Answers the upper one through the air inside.', () => group(disc(1.29, -0.64, -0.61), ring(1.29, 0.03, -0.62))),
      p('Snares', 'steel', 'Wires that rattle on the skin and make the crisp sound.', () => group(...Array.from({ length: 10 }, (_, i) => box(2.1, 0.02, 0.02, 0, -0.67, -0.2 + i * 0.044, undefined, 0.005))), { to: [2.6, -0.2, 0] }),
      p('Shell', 'red', 'A hollow body that makes the note fuller.', () => group(pipe(1.28, 1.18, -0.55, 0.55), pipe(1.29, 1.17, 0.42, 0.5, 'white'), pipe(1.29, 1.17, -0.5, -0.42, 'white'))),
      p('Tension rods', 'steel', 'Turn these to tune the drum.', () => group(around(8, () => at(disc(0.03, -0.64, 0.66), 1.37, 0, 0)), around(8, () => at(block(0.12, 0.5, 0.14, 0.03), 1.33, 0, 0))), { count: 8 }),
      p('Upper skin', 'white', 'The part you hit. It shakes the air.', () => group(disc(1.29, 0.57, 0.6), ring(1.29, 0.03, 0.58), disc(0.45, 0.6, 0.605, 'cream'))),
      p('Upper hoop', 'steel', 'Holds the skin over the edge of the shell.', () => pipe(1.4, 1.3, 0.56, 0.74)),
      p('Sticks', 'wood', 'Make a light, quick strike.', () => group(...[[-0.35, 0.3], [0.3, -0.35]].map(([a, z], i) => { const g = group(rod([-1.2, 0, 0], [0.9, 0, 0], 0.06, undefined, 0.035), at(ball(0.06, undefined, 1.5, 1, 1), 0.93, 0, 0)); return at(turn(g, 0, a + (i ? 0.3 : -0.1), 0), 0, 0.82, z); })), { count: 2 }),
    ],
  },
  {
    slug: 'electric-guitar', title: 'Electric guitar', category: music, article: 'Electric guitar', tint: 'sky', axis: 'z', view: [-40, 12],
    summary: 'Nearly silent by itself. The strings only have to disturb a magnet.',
    what: 'A guitar that needs an amplifier. Its pickups turn the vibration of the strings into a signal that loudspeakers make into sound.',
    parts: (() => {
      const outline: Point[] = [[0.18, -0.35], [0.42, -0.02], [0.62, 0.0], [0.66, -0.3], [0.6, -0.72], [0.72, -1.15], [0.88, -1.6], [0.62, -2.1], [0, -2.25], [-0.62, -2.15], [-0.92, -1.65], [-0.75, -1.1], [-0.62, -0.72], [-0.72, -0.25], [-0.72, 0.18], [-0.52, 0.22], [-0.3, -0.12], [-0.18, -0.35]];
      const line = (pts: Point[]) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getSpacedPoints(90).map((v): Point => [v.x, v.y]);
      return [
        p('Body', 'red', 'Solid wood that holds everything still.', () => board(poly(line(outline)), -0.17, 0.1, undefined, 0.05)),
        p('Neck', 'wood', 'A long arm to press the strings against.', () => group(board(poly([[-0.15, -0.6], [0.15, -0.6], [0.12, 2.0], [0.17, 2.1], [0.24, 2.75], [0.05, 2.85], [-0.2, 2.7], [-0.12, 2.0]]), 0.02, 0.14, undefined, 0.02), board(poly([[-0.15, -0.6], [0.15, -0.6], [0.12, 2.0], [-0.12, 2.0]]), 0.14, 0.18, 'wood-dark'))),
        p('Frets', 'steel', 'Metal strips that set the length of the string, and so the note.', () => group(...Array.from({ length: 18 }, (_, i) => box(0.27, 0.018, 0.02, 0, 2.0 - 2.55 * (1 - 0.944 ** (i + 1)) * 1.5, 0.185, undefined, 0.005))), { count: 18 }),
        p('Tuners', 'steel', 'Turn to tighten or slacken each string.', () => group(...Array.from({ length: 6 }, (_, i) => { const y = 2.18 + i * 0.095; const x = -0.13 - i * 0.008; return group(at(facing(disc(0.028, 0.14, 0.24)), x + 0.05, y, 0), box(0.12, 0.05, 0.05, x - 0.13, y, 0.06, 'white', 0.02)); })), { count: 6 }),
        p('Pickguard', 'white', 'Saves the paint from the pick.', () => board(poly(line([[0.2, -0.45], [0.42, -0.25], [0.48, -0.75], [0.6, -1.35], [0.55, -1.65], [0.28, -1.6], [-0.38, -1.5], [-0.5, -1.0], [-0.42, -0.5], [-0.2, -0.45]])), 0.1, 0.13)),
        p('Pickups', 'black', 'Magnets wrapped in fine wire. They hear the metal strings move.', () => group(...[-0.75, -1.05, -1.38].map((y) => group(board(panel(0.52, 0.15, 0.07, 0, y), 0.12, 0.19), ...Array.from({ length: 6 }, (_, i) => at(facing(disc(0.018, 0.18, 0.205, 'steel')), -0.18 + i * 0.072, y, 0))))), { count: 3 }),
        p('Bridge', 'steel', 'Anchors the strings to the body.', () => group(box(0.52, 0.24, 0.07, 0, -1.72, 0.15), ...Array.from({ length: 6 }, (_, i) => box(0.05, 0.15, 0.05, -0.18 + i * 0.072, -1.68, 0.2, 'golden', 0.01)))),
        p('Knobs', 'golden', 'Loudness and tone.', () => group(...[[0.42, -1.5], [0.5, -1.75], [0.45, -1.98]].map(([x, y]) => at(facing(disc(0.075, 0.1, 0.22)), x, y, 0))), { count: 3 }),
        p('Strings', 'steel', 'Steel, so that the magnets can feel them.', () => group(...Array.from({ length: 6 }, (_, i) => rod([-0.18 + i * 0.072, -1.7, 0.23], [-0.09 + i * 0.036, 2.05, 0.215], 0.011 - i * 0.001))), { count: 6 }),
      ];
    })(),
  },
  {
    slug: 'xylophone', title: 'Xylophone', category: music, article: 'Xylophone', tint: 'orange', axis: 'y', view: [26, 32],
    summary: 'Short bars, high notes. Long bars, low notes.',
    what: 'A percussion instrument made of wooden bars that are struck by mallets. Each bar is tuned to a note of a scale.',
    parts: (() => {
      const n = 8;
      const x = (i: number) => -1.55 + i * 0.44;
      const len = (i: number) => 1.9 - i * 0.14;
      return [
        p('Frame', 'wood', 'Holds the bars at two points, where they move the least.', () => group(...[-1, 1].map((s) => { const a = (len(0) * 0.28) * s; const b = (len(n - 1) * 0.28) * s; const l = Math.hypot(3.6, b - a); return at(turn(block(l, 0.2, 0.14), 0, -Math.atan2(b - a, 3.6), 0), 0, 0, (a + b) / 2); }), box(0.16, 0.2, 1.3, -1.8, 0, 0), box(0.16, 0.2, 0.75, 1.8, 0, 0))),
        p('Pads', 'foam', 'Soft rests that let the bars go on ringing.', () => group(...Array.from({ length: n }, (_, i) => [-1, 1].map((s) => at(disc(0.06, 0.1, 0.16), x(i), 0, len(i) * 0.28 * s))).flat()), { count: n * 2 }),
        p('Bars', 'red', 'The notes. Each length has its own pitch.', () => group(...Array.from({ length: n }, (_, i) => box(0.36, 0.1, len(i), x(i), 0.21, 0, (['red', 'orange', 'yellow', 'leaf', 'green', 'sky', 'blue', 'pink'] as const)[i], 0.03))), { count: n }),
        p('Pins', 'steel', 'Keep the bars in their places.', () => group(...Array.from({ length: n }, (_, i) => [-1, 1].map((s) => at(group(disc(0.025, 0.12, 0.3), disc(0.05, 0.28, 0.32)), x(i), 0, len(i) * 0.28 * s))).flat()), { count: n * 2 }),
        p('Mallets', 'wood', 'A ball on a stick. A softer ball gives a softer sound.', () => group(...[[-0.5, 0.5], [0.45, -0.35]].map(([a, z]) => at(turn(group(rod([-1.1, 0, 0], [0.7, 0, 0], 0.035), at(ball(0.14, 'blue'), 0.75, 0, 0)), 0, a, 0), 0, 0.5, z))), { count: 2 }),
      ];
    })(),
  },
  {
    slug: 'maraca', title: 'Maraca', category: music, article: 'Maraca', tint: 'sun', axis: 'y', view: [24, 14],
    summary: 'Shake it, and a handful of seeds does the rest.',
    what: 'A rattle heard in many Caribbean and Latin genres. It is shaken by its handle and usually played in pairs.',
    parts: [
      p('Handle', 'wood', 'What you hold and shake.', () => lathe([[0, -1.9], [0.2, -1.9], [0.24, -1.8], [0.15, -1.6], [0.13, -0.7], [0.2, -0.5], [0, -0.5]])),
      p('Collar', 'yellow', 'Joins the handle to the head.', () => ring(0.22, 0.07, -0.52)),
      p('Head', 'red', 'A hollow shell that makes the rattle louder. It is drawn cut open here.', () => group(at(shell(0.85, 0.77, undefined, 1.25), 0, 0.5, 0), ...[0.25, 0.75].map((y) => { const R = 0.85 * Math.sqrt(1 - ((y - 0.5) / 1.06) ** 2); return pipe(R + 0.012, R - 0.02, y - 0.06, y + 0.06, y > 0.5 ? 'yellow' : 'green', OPEN); })), { to: [0, 0.7, 0] }),
      p('Seeds', 'soil', 'Hit the shell, and each other, at almost the same time.', () => group(...spread(44).map((v, i) => at(ball(0.075, i % 4 ? undefined : 'wood', 1.25, 1, 1), v.x * 0.46 * ((i % 5) / 5 + 0.25), -0.28 + (i % 6) * 0.07 + Math.abs(v.x) * 0.1, v.z * 0.46 * ((i % 5) / 5 + 0.25)))), { to: [1.5, 0.35, 0] }),
    ],
  },
  {
    slug: 'tambourine', title: 'Tambourine', category: music, article: 'Tambourine', tint: 'mint', axis: 'y', view: [26, 32],
    summary: 'A tiny drum surrounded by tiny cymbals, played by shaking.',
    what: 'A percussion instrument: a frame of wood or plastic with pairs of small metal jingles, and in its classic form a skin.',
    parts: [
      p('Frame', 'red', 'A light ring with slots cut for the jingles.', () => group(pipe(1.5, 1.4, -0.28, -0.14), pipe(1.5, 1.4, 0.14, 0.3), around(6, () => { const m = pipe(1.5, 1.4, -0.15, 0.15, undefined, [0, 0.55]); return m; }))),
      p('Jingles', 'golden', 'Thin discs that clash in pairs.', () => many(6, (i) => { const a = ((i + 0.5) / 6) * Math.PI * 2 + 0.26; const m = many(2, (j) => at(lathe([[0.03, 0], [0.1, 0.03], [0.21, 0], [0.21, -0.012], [0.1, 0.018], [0.03, -0.012]]), 0, j ? 0.04 : -0.04, 0)); return at(m, 1.45 * Math.cos(a), 0, 1.45 * Math.sin(a)); }), { count: 12 }),
      p('Pins', 'steel', 'Hold each pair loosely, so that it can shake.', () => many(6, (i) => { const a = ((i + 0.5) / 6) * Math.PI * 2 + 0.26; return at(disc(0.025, -0.17, 0.17), 1.45 * Math.cos(a), 0, 1.45 * Math.sin(a)); }), { count: 6 }),
      p('Skin', 'cream', 'Gives a note when you tap it.', () => group(disc(1.49, 0.3, 0.325), pipe(1.52, 1.49, 0.2, 0.325))),
      p('Tacks', 'golden', 'Keep the skin tight on the frame.', () => around(18, () => at(ball(0.035), 1.52, 0.25, 0)), { count: 18 }),
    ],
  },
  {
    slug: 'bell', title: 'Bell', category: music, article: 'Bell', tint: 'lilac', axis: 'y', view: [26, 10],
    summary: 'A cup of metal that keeps talking long after it was hit.',
    what: 'A struck instrument, usually a hollow cup that sounds one strong note, hit by a clapper inside it or by a hammer.',
    parts: [
      p('Clapper', 'grey', 'Swings and strikes the rim from inside.', () => group(rod([0, 0.75, 0], [0, -0.75, 0], 0.05), at(ball(0.2), 0, -0.8, 0), disc(0.07, -1.15, -0.95), ring(0.09, 0.03, 0.78))),
      p('Bell', 'golden', 'The thick rim sounds when it is hit. It is drawn cut open here.', () => lathe([...soft([[0, 1.05], [0.42, 1.0], [0.62, 0.75], [0.7, 0.2], [0.85, -0.35], [1.25, -0.9]], 34), [1.24, -0.98], [1.08, -0.94], ...soft([[1.08, -0.94], [0.74, -0.35], [0.6, 0.2], [0.52, 0.7], [0.35, 0.9], [0, 0.94]], 34)], undefined, OPEN)),
      p('Crown', 'golden', 'Loops of metal for hanging it up.', () => group(disc(0.2, 1.03, 1.12), ...[0, 1, 2].map((i) => turn(at(group(turn(ring(0.17, 0.05), H, 0, 0)), 0, 1.25, 0), 0, i * 1.05, 0)))),
      p('Yoke', 'wood', 'The beam that the bell swings on.', () => group(box(2.4, 0.34, 0.36, 0, 1.6, 0), ...[-1, 1].map((x) => box(0.1, 0.42, 0.42, 0.45 * x, 1.6, 0, 'black', 0.02)))),
      p('Pivots', 'steel', 'Pins at each end that rest in the tower.', () => at(lying(group(disc(0.09, -1.5, -1.2), disc(0.09, 1.2, 1.5))), 0, 1.6, 0), { count: 2 }),
    ],
  },
] satisfies Thing[];
