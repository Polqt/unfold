import * as THREE from 'three';
import type { Finish } from '../engine/finishes';
import { mesh } from '../engine/geometry';
import {
  around, at, ball, board, box, chance, circle, disc, facing, gear, group, holed, lathe, lying,
  many, OPEN, type Point, part as p, panel, pipe, plate, poly, ring, rod, shell, soft, spin,
  type Thing, tub, turn, wire, Z,
} from './kit';

const music = 'Musical Instruments';
const farm = 'Agriculture';

/** A pointed leaf standing at the origin. It leans towards the viewer by `curl` at the tip. */
function blade(w: number, h: number, t: number, curl: number) {
  const g = new THREE.BoxGeometry(1, 1, t, 2, 14, 1).translate(0, 0.5, 0);
  const at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i);
    at.setXYZ(i, at.getX(i) * w * Math.max(Math.sqrt(1 - y * y), 0.04), y * h, at.getZ(i) + curl * y * y);
  }
  g.computeVertexNormals();
  return mesh(g);
}

/** The outline of a violin body, `k` times full size. */
const violin = (k: number) => {
  const right = soft([[0, -1.5], [0.5, -1.45], [0.78, -1.1], [0.7, -0.7], [0.47, -0.45], [0.42, -0.15], [0.5, 0.1], [0.62, 0.38], [0.56, 0.72], [0.32, 0.93], [0, 0.96]], 48);
  const left = right.slice(1, -1).reverse().map(([x, y]): Point => [-x, y]);
  return poly([...right, ...left].map(([x, y]): Point => [x * k, (y + 0.27) * k - 0.27]));
};

/** Marks at the logarithms of 1 to 10, as on a slide rule. */
const logs = (y: number, h: number, z: number) =>
  many(46, (i) => {
    const v = 1 + i * 0.2;
    return box(0.012, i % 5 ? h * 0.55 : h, 0.006, -1.4 + 2.8 * Math.log10(v), y, z, undefined, 0.002);
  }, 'ink');

/** Points on a quarter circle, from the bottom or the equator, stopping short by `lost`. */
const quarter = (r: number, from: number, to: number): Point[] =>
  Array.from({ length: 25 }, (_, i) => {
    const a = from + ((to - from) * i) / 24;
    return [Math.max(r * Math.cos(a), 0), r * Math.sin(a)];
  });
const boat = (from: number, to: number, finish?: Finish) => {
  const m = lathe([...quarter(1, from, to), ...quarter(0.93, from, to).reverse()], finish);
  m.geometry.scale(2.4, 0.36, 0.44);
  return m;
};

/** One side of a stepped pyramid, cut through the middle so that its inside shows. */
const steps = (n: number, base: number, height: number, z1: number) =>
  many(n, (i) => {
    const w = base * (1 - i / n);
    return box(w * 2, height / n, w + z1, 0, -0.9 + ((i + 0.5) * height) / n, (z1 - w) / 2, undefined, 0.004);
  });

/** The smooth skin over the back half of the pyramid: a lathe pressed square. */
const casing = () => {
  const k = Math.SQRT2;
  const m = lathe([[1.54 * k, -0.9], [1.61 * k, -0.9], [0, 1.1], [0, 1.01]], undefined, [Math.PI * 0.75, Math.PI * 1.75], 8);
  const g = m.geometry.getAttribute('position');
  for (let i = 0; i < g.count; i++) {
    const [x, z] = [g.getX(i), g.getZ(i)];
    const s = Math.hypot(x, z) / (k * Math.max(Math.abs(x), Math.abs(z), 1e-6));
    g.setXYZ(i, x * s, g.getY(i), z * s);
  }
  m.geometry.computeVertexNormals();
  return m;
};

const colours: Finish[] = ['red', 'orange', 'yellow', 'green', 'blue'];

export default [
  {
    slug: 'trumpet', title: 'Trumpet', category: music, article: 'Trumpet', tint: 'cobalt', axis: 'x', view: [28, 14],
    summary: 'Buzz your lips at one end and the whole room hears it at the other.',
    what: 'A brass instrument, played by blowing through nearly closed lips. Most modern ones have three valves.',
    parts: [
      p('Mouthpiece', 'steel', 'Your lips buzz against this and start the sound.', () => at(lying(lathe([[0.03, -2.5], [0.16, -2.5], [0.17, -2.42], [0.07, -2.2], [0.055, -1.96], [0.03, -1.96]])), 0, 0.35, 0.24), { to: [-0.8, 0, 0] }),
      p('Lead pipe', 'golden', 'Carries the sound to the valves. The bend slides, for tuning.', () => wire([[-1.95, 0.35, 0.24], [0, 0.35, 0.24], [1.0, 0.35, 0.24], [1.33, 0.2, 0.24], [1.42, 0, 0.24], [1.33, -0.2, 0.24], [1.0, -0.35, 0.2], [0.46, -0.35, 0]], 0.06), { to: [0, 0, 1.2] }),
      p('Valve casings', 'golden', 'Three tubes, one for each finger.', () => many(3, (i) => at(pipe(0.15, 0.125, -0.6, 0.5), (i - 1) * 0.31, 0, 0)), { to: [0, 0, 0], count: 3 }),
      p('Valves', 'steel', 'Press one and the air takes a longer way round, so the note drops.', () => many(3, (i) => at(lathe([[0, -0.55], [0.12, -0.55], [0.12, 0.42], [0.035, 0.42], [0.035, 0.74], [0.12, 0.74], [0.12, 0.8], [0, 0.8]]), (i - 1) * 0.31, 0, 0)), { to: [0, 1.5, 0], count: 3 }),
      p('Bell', 'golden', 'Flares out and sends the sound forwards.', () => group(wire([[-0.47, -0.35, 0], [-1.0, -0.35, -0.12], [-1.38, -0.2, -0.24], [-1.48, 0, -0.24], [-1.38, 0.2, -0.24], [-1, 0.35, -0.24], [0, 0.35, -0.24], [0.92, 0.35, -0.24]], 0.06), at(lying(lathe([[0.045, 0.9], [0.062, 0.9], [0.1, 1.4], [0.2, 1.9], [0.42, 2.2], [0.7, 2.32], [0.7, 2.35], [0.4, 2.25], [0.17, 1.93], [0.075, 1.4]])), 0, 0.35, -0.24)), { to: [0.3, 0, -1.2] }),
    ],
  },
  {
    slug: 'violin', title: 'Violin', category: music, article: 'Violin', tint: 'mint', axis: 'z', view: [-42, 14],
    summary: 'A thin wooden box that turns a tiny rub on a string into music.',
    what: 'A wooden string instrument, the smallest and highest-pitched in regular use in the violin family. Most have a hollow wooden body.',
    parts: [
      p('Back', 'oak-dark', 'Closes the box, and moves with the sound.', () => board(violin(1), -0.24, -0.18)),
      p('Sound post', 'wood', 'A small stick that joins the top to the back inside.', () => rod([0.16, -0.62, -0.17], [0.16, -0.62, 0.11], 0.045)),
      p('Ribs', 'wood-dark', 'Thin strips, bent to follow the outline.', () => board(holed(violin(0.97), violin(0.91)), -0.18, 0.12)),
      p('Top', 'red', 'The part that sings. The holes let the air and the sound out.', () => board(holed(violin(1), panel(0.06, 0.52, 0.03, -0.3, -0.36), panel(0.06, 0.52, 0.03, 0.3, -0.36)), 0.12, 0.18)),
      p('Tailpiece', 'black', 'Holds the lower ends of the strings.', () => board(poly([[-0.06, -1.42], [0.06, -1.42], [0.15, -0.86], [-0.15, -0.86]]), 0.2, 0.26)),
      p('Bridge', 'wood', 'Carries the shaking of the strings down to the top.', () => board(poly([[-0.19, -0.45], [0.19, -0.45], [0.19, -0.41], [-0.19, -0.41]]), 0.18, 0.4)),
      p('Neck and scroll', 'oak-dark', 'Your left hand lives here. The black strip is the fingerboard.', () => group(box(0.17, 1.24, 0.16, 0, 1.6, 0.1, undefined, 0.03), board(poly([[-0.13, 0.12], [0.13, 0.12], [0.09, 1.98], [-0.09, 1.98]]), 0.2, 0.25, 'black'), at(turn(ring(0.1, 0.055), 0, 0, Math.PI / 2), 0, 2.32, 0.06), ...[1.94, 2.04, 2.14, 2.2].map((y, i) => rod([i % 2 ? 0.09 : -0.09, y, 0.1], [i % 2 ? 0.33 : -0.33, y, 0.1], 0.028, 'black'))), { to: [0, 0.9, 0.2] }),
      p('Strings', 'steel', 'Four of them. The bow or a finger sets them moving.', () => many(8, (i) => { const x = (i % 4) - 1.5; return i < 4 ? rod([x * 0.05, -0.9, 0.275], [x * 0.085, -0.43, 0.41], 0.009) : rod([x * 0.085, -0.43, 0.41], [x * 0.04, 1.98, 0.265], 0.009); }), { count: 4 }),
    ],
  },
  {
    slug: 'harmonica', title: 'Harmonica', category: music, article: 'Harmonica', tint: 'tomato', axis: 'y', view: [28, 22],
    summary: 'A pocket full of tiny metal tongues, each with one note to say.',
    what: 'A free reed wind instrument, used in blues, folk, classical music, jazz, country and rock.',
    parts: (() => {
      const arch = (s: number) => {
        const line = (a: number, b: number): Point[] => Array.from({ length: 17 }, (_, i) => [a * Math.cos((i / 16) * Math.PI), 0.13 + b * Math.sin((i / 16) * Math.PI)]);
        const m = turn(board(poly([...line(0.45, 0.3), ...line(0.42, 0.27).reverse()]), -1.4, 1.4), 0, Math.PI / 2, 0);
        return s > 0 ? m : turn(group(m), Math.PI, 0, 0);
      };
      const reeds = (s: number) => group(box(2.7, 0.03, 0.84, 0, s * 0.112, 0, undefined, 0.004), many(10, (i) => box(0.1, 0.014, 0.6 - i * 0.03, -1.13 + i * 0.25, s * 0.136, 0, undefined, 0.003), 'steel'));
      return [
        p('Lower cover', 'steel', 'Protects the reeds and throws the sound away from you.', () => arch(-1)),
        p('Lower reed plate', 'golden', 'These reeds speak when you draw breath in.', () => reeds(-1)),
        p('Comb', 'wood-dark', 'Splits your breath into separate little rooms, one for each hole.', () => many(12, (i) => i ? box(0.07, 0.19, 0.7, -1.51 + i * 0.25 + 0.0, 0, 0.07, undefined, 0.005) : box(2.7, 0.19, 0.13, 0, 0, -0.35, undefined, 0.005))),
        p('Upper reed plate', 'golden', 'These reeds speak when you blow out.', () => reeds(1)),
        p('Upper cover', 'steel', 'Your hands close round it to shape the sound.', () => arch(1)),
      ];
    })(),
  },
  {
    slug: 'hi-hat', title: 'Hi-hat', category: music, article: 'Hi-hat', tint: 'pink', axis: 'y', view: [30, 18],
    summary: 'Two cymbals that clap when you put your foot down.',
    what: 'A pair of cymbals and a pedal on a metal stand, part of the standard drum kit.',
    parts: (() => {
      const cup: Point[] = [[0.05, 0.72], [0.22, 0.74], [0.3, 0.84], [1.1, 0.96], [1.1, 0.98], [0.3, 0.87], [0.2, 0.77], [0.05, 0.75]];
      return [
        p('Pedal', 'red', 'Your foot pulls the rod down.', () => turn(box(0.32, 0.05, 1.0, 0.18, -1.42, 0.62, undefined, 0.02), 0.0), { to: [0, 0, 1.0] }),
        p('Stand', 'steel', 'A hollow tube on three legs.', () => group(pipe(0.075, 0.045, -1.25, 0.7), around(3, () => rod([0.08, -0.75, 0], [0.95, -1.55, 0], 0.04)), pipe(0.13, 0.08, -0.82, -0.68, 'black')), { to: [0, 0, 0] }),
        p('Pull rod', 'steel', 'Runs up the middle of the stand, from the pedal to the top cymbal.', () => rod([0, -1.4, 0], [0, 1.75, 0], 0.022), { to: [0, 2.0, 0] }),
        p('Bottom cymbal', 'golden', 'Stays where it is, facing up.', () => lathe(cup), { to: [0, 0.25, 0] }),
        p('Top cymbal', 'golden', 'Moves with the rod and meets the other one.', () => lathe(cup.map(([r, y]): Point => [r, 1.98 - y]).reverse()), { to: [0, 0.75, 0] }),
        p('Clutch', 'black', 'Grips the rod and holds the top cymbal on it.', () => group(pipe(0.1, 0.03, 1.27, 1.5), rod([0.1, 1.4, 0], [0.24, 1.4, 0], 0.03, 'steel')), { to: [0, 1.15, 0] }),
      ];
    })(),
  },
  {
    slug: 'metronome', title: 'Metronome', category: music, article: 'Metronome', tint: 'sun', axis: 'z', view: [-38, 14],
    summary: 'The most patient music teacher in the world. It never speeds up.',
    what: 'A device that clicks at a steady interval, which the user sets in beats per minute.',
    motion: {
      title: 'Tick', show: ['case', 'clockwork', 'scale', 'pendulum', 'weight'],
      text: 'The pendulum swings from side to side in even time. Slide the weight up the rod and it swings more slowly, slide it down and it swings faster.',
      move: (part, t, amount) => {
        for (const id of ['pendulum', 'weight']) spin(part(id), Z, 0.15 * amount * Math.sin(t * 4), [0, -0.72, 0]);
        return 'Every swing takes the same time.';
      },
    },
    parts: (() => {
      const face = (k: number, inset = 0) => poly([[-0.85 * k, -1.3 + inset], [0.85 * k, -1.3 + inset], [0.36 * k, 1.3 - inset], [-0.36 * k, 1.3 - inset]]);
      return [
        p('Case', 'wood-dark', 'A hollow box, which makes the click louder.', () => group(board(face(1), -0.62, -0.54), board(holed(face(1), face(0.82, 0.12)), -0.54, 0.2), box(1.9, 0.12, 1.1, 0, -1.37, -0.2, undefined, 0.03))),
        p('Clockwork', 'golden', 'A spring you wind up keeps the pendulum swinging.', () => group(board(gear(28, 0.32, 0.05), -0.42, -0.34), at(board(gear(14, 0.15, 0.05), -0.42, -0.34), 0.34, 0.36, 0), at(facing(disc(0.2, -0.33, -0.16)), 0, 0, 0)).translateY(-0.72)),
        p('Scale', 'paper', 'Shows where to set the weight for each speed.', () => group(board(poly([[-0.2, -0.15], [0.2, -0.15], [0.2, 1.05], [-0.2, 1.05]]), -0.1, -0.06), many(13, (i) => box(i % 3 ? 0.12 : 0.24, 0.012, 0.006, 0, -0.06 + i * 0.085, -0.057, undefined, 0.002), 'ink'))),
        p('Pendulum', 'steel', 'Swings from side to side, with a click for every swing.', () => rod([0, -1.0, 0.0], [0, 1.1, 0.0], 0.022)),
        p('Weight', 'golden', 'Slide it up to slow down, or down to speed up.', () => board(holed(poly([[-0.17, 0.5], [0.17, 0.5], [0.11, 0.78], [-0.11, 0.78]]), panel(0.05, 0.2, 0.01, 0, 0.64)), 0.03, 0.13)),
        p('Front panel', 'wood', 'Covers the clockwork and leaves the pendulum free.', () => board(poly([[-0.84, -1.29], [0.84, -1.29], [0.7, -0.52], [-0.7, -0.52]]), 0.21, 0.27)),
      ];
    })(),
  },
  {
    slug: 'music-box', title: 'Music box', category: music, article: 'Music box', tint: 'lilac', axis: 'y', view: [32, 30],
    summary: 'The tune is not recorded. It is written in pins.',
    what: 'An automatic instrument in a box. Pins on a turning cylinder or disc pluck the tuned teeth of a steel comb.',
    parts: [
      p('Box', 'wood-dark', 'Holds the works, and makes the sound fuller.', () => at(tub(2.6, 1.8, 0.85, 0.1, 0.05), 0, -0.85, 0)),
      p('Bedplate', 'golden', 'Everything that moves is screwed to this.', () => box(2.2, 0.08, 1.4, 0, -0.66, 0, undefined, 0.02)),
      p('Spring motor', 'steel', 'Wind it up and it turns the cylinder.', () => group(at(lying(pipe(0.33, 0.05, 0, 0.32)), -1.0, -0.26, -0.2), at(lying(plate(gear(30, 0.3, 0.05), 0, 0.05)), -0.63, -0.26, -0.2))),
      p('Cylinder', 'golden', 'Each pin is one note. Where it sits decides when it is played.', () => group(at(lying(disc(0.26, -0.5, 1.0)), 0, -0.26, -0.2), at(lying(many(110, (i) => { const a = chance(i) * Math.PI * 2; return at(ball(0.018), 0.27 * Math.cos(a), -0.42 + Math.floor(chance(i + 500) * 18) * 0.079, 0.27 * Math.sin(a)); }, 'steel')), 0, -0.26, -0.2))),
      p('Comb', 'steel', 'Long teeth sing low, short teeth sing high.', () => many(19, (i) => i < 18 ? box(0.055, 0.02, 0.32, -0.42 + i * 0.079, -0.26, 0.27, undefined, 0.002) : box(1.5, 0.14, 0.2, 0.25, -0.28, 0.53, undefined, 0.01))),
      p('Lid', 'wood-dark', 'Lift it to hear the tune.', () => group(box(2.6, 0.1, 1.8, 0, 0.06, 0, undefined, 0.03), at(plate(panel(1.4, 0.8, 0.38), 0, 0.02, 'golden'), 0, 0.11, 0))),
    ],
  },
  {
    slug: 'abacus', title: 'Abacus', category: 'Mathematics', article: 'Abacus', tint: 'orange', axis: 'z', view: [-32, 14],
    summary: 'A calculator with no battery, no screen and no off switch.',
    what: 'A hand-operated calculating tool, used from ancient times until electronic calculators largely replaced it.',
    parts: (() => {
      const bead = (x: number, y: number) => at(lathe([[0.04, -0.09], [0.09, -0.09], [0.17, -0.01], [0.17, 0.01], [0.09, 0.09], [0.04, 0.09]], undefined, undefined, 20), x, y, 0);
      const xs = Array.from({ length: 9 }, (_, i) => (i - 4) * 0.36);
      return [
        p('Rods', 'steel', 'One for each digit of the number.', () => many(9, (i) => rod([xs[i], -0.9, 0], [xs[i], 0.9, 0], 0.028)), { count: 9 }),
        p('Lower beads', 'red', 'Each one counts for one.', () => many(36, (i) => { const c = i % 9; const k = Math.floor(i / 9); const up = [2, 0, 4, 1, 3, 0, 2, 4, 1][c]; return bead(xs[c], -0.77 + k * 0.19 + (k >= 4 - up ? 0.24 : 0)); }), { count: 36 }),
        p('Upper beads', 'golden', 'Each one counts for five.', () => many(9, (i) => bead(xs[i], [0.52, 0.74, 0.74, 0.52, 0.74, 0.52, 0.52, 0.74, 0.74][i])), { count: 9 }),
        p('Beam', 'wood', 'Beads pushed against it are counted. The rest are not.', () => box(3.2, 0.1, 0.1, 0, 0.33, 0.24, undefined, 0.01)),
        p('Frame', 'wood-dark', 'Holds the ends of the rods.', () => board(holed(panel(3.6, 2.2, 0.08), panel(3.24, 1.82, 0.03)), -0.18, 0.3, undefined, 0.02)),
      ];
    })(),
  },
  {
    slug: 'slide-rule', title: 'Slide rule', category: 'Mathematics', article: 'Slide rule', tint: 'sky', axis: 'y', view: [-20, 16],
    summary: 'Slide one ruler along another and it multiplies for you.',
    what: 'A mechanical calculator made of sliding rulers, for multiplication, division, roots, logarithms and more.',
    parts: [
      p('Lower rail', 'cream', 'Fixed. Its marks crowd together towards the right.', () => group(box(3.2, 0.3, 0.16, 0, -0.37, 0, undefined, 0.02), logs(-0.27, 0.09, 0.082))),
      p('Slide', 'white', 'Move it to add one length to another. On these scales that means multiply.', () => at(group(box(3.2, 0.42, 0.12, 0, 0, 0, undefined, 0.01), logs(-0.15, 0.09, 0.062), logs(0.15, 0.09, 0.062)), 0.5, 0, 0)),
      p('Upper rail', 'cream', 'Fixed to the lower one at both ends.', () => group(box(3.2, 0.3, 0.16, 0, 0.37, 0, undefined, 0.02), logs(0.27, 0.09, 0.082))),
      p('Cursor', 'glass', 'A clear window with a thin line, for reading the answer.', () => group(box(0.5, 1.12, 0.03, 0.55, 0, 0.13, undefined, 0.01), box(0.012, 1.1, 0.008, 0.55, 0, 0.15, 'red', 0.003), ...[-0.57, 0.57].map((y) => box(0.54, 0.08, 0.26, 0.55, y, 0.02, 'steel', 0.01))), { to: [0, 0.6, 0.9] }),
    ],
  },
  {
    slug: 'tower-of-hanoi', title: 'Tower of Hanoi', category: 'Mathematics', article: 'Tower of Hanoi', tint: 'lilac', axis: 'y', view: [24, 20],
    summary: 'Move the tower to another rod, one disk at a time. Never put a big one on a small one.',
    what: 'A mathematical puzzle of three rods and disks of different diameters, which can slide onto any rod.',
    parts: [
      p('Base', 'wood-dark', 'Holds the three rods upright.', () => plate(panel(4.4, 1.6, 0.2), -0.75, -0.55, undefined, 0.03)),
      p('Rods', 'wood', 'Start, spare and finish.', () => many(3, (i) => disc(0.06, -0.55, 0.9).translateX((i - 1) * 1.42)), { count: 3, to: [0, 0.25, 0] }),
      ...['Largest', 'Second', 'Third', 'Fourth', 'Smallest'].map((name, i) =>
        p(`${name} disk`, colours[i], ['Moves only once in the best solution.', 'Must wait until every smaller disk is out of the way.', 'Goes back and forth to make room.', 'Moves twice as often as the disk below it.', 'Moves every second turn in the best solution.'][i], () => at(pipe(0.66 - i * 0.11, 0.075, -0.54 + i * 0.2, -0.36 + i * 0.2), -1.42, 0, 0), { to: [0, 0.9 + i * 0.32, 0] })),
    ],
  },
  {
    slug: 'sundial', title: 'Sundial', category: 'History', article: 'Sundial', tint: 'leaf', axis: 'y', view: [34, 26],
    summary: 'A clock with one moving part, and that part is the Sun.',
    what: 'A device that tells the time of day from the position of the Sun. A gnomon casts a shadow onto a flat plate, the dial.',
    parts: [
      p('Pedestal', 'stone', 'Keeps the dial level and out of the shade.', () => lathe([[0, -1.6], [0.75, -1.6], [0.75, -1.45], [0.5, -1.35], [0.3, -1.1], [0.26, -0.5], [0.36, -0.25], [0.6, -0.12], [0.6, 0], [0, 0]])),
      p('Dial', 'golden', 'The flat plate that the shadow falls on.', () => disc(1.1, 0.01, 0.11)),
      p('Hour lines', 'ink', 'Read the time where the edge of the shadow crosses them.', () => many(13, (i) => { const a = Math.atan(Math.tan(((i - 6) * Math.PI) / 12.001) * Math.sin(0.9)); const [x, z] = [Math.sin(a), -Math.cos(a)]; return rod([x * 0.68, 0.12, z * 0.68 + 0.05], [x * 1.0, 0.12, z * 1.0 + 0.05], 0.012); })),
      p('Gnomon', 'steel', 'Casts the shadow. Its sloping edge lies in line with the axis of the Earth.', () => turn(board(poly([[-0.55, 0.14], [0.6, 0.14], [0.6, 1.4]]), -0.03, 0.03), 0, Math.PI / 2, 0)),
    ],
  },
  {
    slug: 'doric-column', title: 'Doric column', category: 'Architecture', article: 'Doric order', tint: 'sky', axis: 'y', view: [30, 12],
    summary: 'The plainest of the Greek columns, and the one that looks strongest.',
    what: 'One of the three orders of ancient Greek and later Roman architecture, known by the simple round capitals of its columns.',
    parts: [
      p('Steps', 'stone', 'In Greece the column stands straight on the top one, with no base.', () => many(3, (i) => box(2.3 - i * 0.3, 0.14, 1.9 - i * 0.3, 0, -2.13 + i * 0.14, 0, undefined, 0.01))),
      p('Shaft', 'paper', 'Grooved from top to bottom, and narrower at the top.', () => { const m = plate(gear(20, 0.5, 0.035), 0, 2.5); const g = m.geometry.getAttribute('position'); for (let i = 0; i < g.count; i++) { const k = 1 - g.getY(i) * 0.09; g.setXYZ(i, g.getX(i) * k, g.getY(i) - 1.78, g.getZ(i) * k); } m.geometry.computeVertexNormals(); return m; }),
      p('Echinus', 'paper', 'A round cushion that widens to meet the square above.', () => lathe([[0, 0.73], [0.4, 0.73], [0.44, 0.8], [0.62, 0.95], [0.63, 1.0], [0, 1.0]])),
      p('Abacus', 'paper', 'A square slab, which the beam sits on.', () => box(1.3, 0.16, 1.3, 0, 1.09, 0, undefined, 0.01)),
      p('Architrave', 'stone', 'The stone beam that crosses from column to column.', () => group(box(2.5, 0.36, 0.95, 0, 1.36, 0, undefined, 0.01), box(2.5, 0.05, 1.02, 0, 1.57, 0, undefined, 0.01))),
      p('Frieze', 'stone', 'Blocks with upright grooves, taking turns with flat panels.', () => group(box(2.5, 0.44, 0.9, 0, 1.83, 0, 'paper', 0.01), many(9, (i) => box(0.1, 0.42, 0.06, (Math.floor(i / 3) - 1) * 1.0 + ((i % 3) - 1) * 0.13, 1.83, 0.485, undefined, 0.01), 'blue'))),
      p('Cornice', 'stone', 'Sticks out, to throw the rain clear of the wall.', () => group(box(2.7, 0.16, 1.35, 0, 2.14, 0, undefined, 0.01), box(2.8, 0.08, 1.45, 0, 2.27, 0, undefined, 0.01))),
    ],
  },
  {
    slug: 'great-pyramid', title: 'Great Pyramid of Giza', category: 'History', article: 'Great Pyramid of Giza', tint: 'orange', axis: 'z', view: [24, 18],
    summary: 'A mountain of blocks with a few small rooms hidden inside. Drawn cut in half.',
    what: 'The largest of the Egyptian pyramids and the tomb of the pharaoh Khufu, the oldest of the Seven Wonders of the Ancient World.',
    parts: [
      p('Casing', 'paper', 'Smooth white stone, which once covered the whole pyramid. Most of it is gone.', casing, { to: [0, 0, -1.2] }),
      p('Core', 'sand', 'Rough blocks, laid in level rows.', () => steps(18, 1.45, 1.8, 0), { to: [0, 0, 0] }),
      p('Passages', 'black', 'Narrow and steep. One goes up, and one goes down into the rock.', () => many(3, (i) => [() => rod([-1.12, -0.48, 0.03], [-0.54, -0.89, 0.03], 0.024), () => rod([-0.88, -0.66, 0.03], [-0.5, -0.4, 0.03], 0.024), () => rod([-0.5, -0.4, 0.03], [0.0, -0.4, 0.03], 0.02)][i]()), { to: [0, 0, 0.6] }),
      p('Grand Gallery', 'golden', 'A tall sloping hall that leads to the King\'s Chamber.', () => board(poly([[-0.48, -0.36], [-0.42, -0.36], [0.0, -0.06], [0.0, 0.07], [-0.48, -0.25]]), 0.005, 0.07), { to: [0, 0, 1.0] }),
      p('Queen\'s Chamber', 'blue', 'Lower down. The name came later, and no queen was buried here.', () => board(poly([[0.02, -0.46], [0.18, -0.46], [0.18, -0.36], [0.1, -0.3], [0.02, -0.36]]), 0.005, 0.08), { to: [0, 0, 1.0] }),
      p('King\'s Chamber', 'red', 'Holds a granite coffin, with rooms above that take the weight off the roof.', () => group(box(0.24, 0.13, 0.08, 0.16, 0.0, 0.045, undefined, 0.004), many(4, (i) => box(0.2, 0.025, 0.06, 0.16, 0.1 + i * 0.045, 0.035, undefined, 0.002))), { to: [0, 0, 1.4] }),
    ],
  },
  {
    slug: 'katana', title: 'Katana', category: 'History', article: 'Katana', tint: 'tomato', axis: 'x', view: [18, 14],
    summary: 'A blade held in its handle by one small peg.',
    what: 'A Japanese sword with a curved, single-edged blade, a round or square guard and a long grip for two hands.',
    parts: [
      p('Pommel', 'golden', 'Caps the end of the grip.', () => { const m = lathe([[0, -2.36], [0.13, -2.32], [0.16, -2.22], [0, -2.22]]); m.geometry.scale(1, 1, 0.7); return lying(m); }, { to: [-1.1, 0, 0] }),
      p('Grip', 'blue', 'Wrapped in cord, so that it does not slip.', () => { const m = pipe(0.155, 0.12, -2.2, -1.02, 'paper'); const w = many(18, (i) => at(turn(ring(0.157, 0.016), 0, 0, i % 2 ? 0.42 : -0.42), 0, -2.08 + Math.floor(i / 2) * 0.12, 0)); for (const o of [m, w]) o.geometry.scale(1, 1, 0.6); return lying(group(m, w)); }, { to: [-0.8, 0, 0] }),
      p('Peg', 'wood', 'Goes through the grip and the hidden end of the blade.', () => rod([-1.35, 0, -0.14], [-1.35, 0, 0.14], 0.028), { to: [-0.8, 0, 0.8] }),
      p('Guard', 'black', 'Stops your hand from sliding onto the blade.', () => lying(plate(holed(circle(0.34), panel(0.2, 0.09, 0.01)), -1.01, -0.95)), { to: [-0.3, 0, 0] }),
      p('Collar', 'golden', 'Keeps the blade tight in its sheath.', () => turn(board(holed(panel(0.11, 0.25, 0.02), panel(0.06, 0.2, 0.01)), -0.94, -0.78), 0, Math.PI / 2, 0), { to: [0.1, 0, 0] }),
      p('Blade', 'steel', 'The narrow end is hidden inside the grip.', () => { const mid = (x: number) => 0.045 * (x + 0.9) ** 2; const xs = Array.from({ length: 25 }, (_, i) => -0.9 + i * 0.13); return board(poly([[-1.9, -0.06], [-0.9, -0.075], ...xs.map((x): Point => [x, mid(x) - 0.09]), [2.42, mid(2.42) + 0.06], ...xs.reverse().map((x): Point => [x, mid(x) + 0.09]), [-0.9, 0.075], [-1.9, 0.06]]), -0.022, 0.022, undefined, 0.012); }, { to: [0.7, 0, 0] }),
    ],
  },
  {
    slug: 'trebuchet', title: 'Trebuchet', category: 'History', article: 'Trebuchet', tint: 'mint', axis: 'y', view: [30, 16],
    summary: 'A heavy box falls, a long arm swings, and a sling lets go of the stone.',
    what: 'A catapult that uses a hinged arm with a sling on its tip. It was a powerful siege engine until gunpowder came.',
    parts: [
      p('Frame', 'wood-dark', 'Has to be tall, so the weight has far to fall.', () => group(...[-0.55, 0.55].flatMap((z) => [box(3.6, 0.14, 0.16, 0.45, -1.2, z, undefined, 0.02), rod([-0.95, -1.13, z], [-0.04, 0.95, z], 0.07), rod([0.95, -1.13, z], [0.04, 0.95, z], 0.07), box(0.26, 0.26, 0.16, 0, 1.0, z, undefined, 0.02)]), ...[-1.28, 2.18].map((x) => box(0.14, 0.14, 0.92, x, -1.2, 0, undefined, 0.02))), { to: [0, 0, 0] }),
      p('Trough', 'wood', 'Guides the stone while the sling drags it.', () => box(2.0, 0.06, 0.4, 1.0, -1.08, 0, undefined, 0.01), { to: [0, 0, 1.4] }),
      p('Axle', 'steel', 'The arm turns on it.', () => rod([0, 1.0, -0.75], [0, 1.0, 0.75], 0.06), { to: [0, 0, 1.1] }),
      p('Arm', 'wood', 'Short on the heavy side and long on the other, which makes the tip fast.', () => board(poly([[-0.72, 1.33], [1.9, -0.17], [1.94, -0.08], [-0.6, 1.53]]), -0.09, 0.09), { to: [0, 0.8, 0] }),
      p('Counterweight', 'red', 'A box full of stones or earth. Its fall does all the work.', () => group(box(0.62, 0.6, 0.62, -0.64, 0.6, 0, undefined, 0.03), ...[-0.16, 0.16].map((z) => rod([-0.64, 0.9, z], [-0.64, 1.42, z], 0.03, 'steel')), rod([-0.64, 1.4, -0.2], [-0.64, 1.4, 0.2], 0.03, 'steel')), { to: [-1.2, 0.5, 0] }),
      p('Sling', 'leather', 'Makes the arm longer without making it heavier.', () => group(...[-0.12, 0.12].map((z) => wire([[1.9, -0.2, z * 0.4], [1.5, -0.6, z], [0.75, -0.86, z]], 0.018)), box(0.44, 0.03, 0.34, 0.55, -1.02, 0, undefined, 0.01)), { to: [0.9, 0.3, 0] }),
      p('Stone', 'stone', 'Leaves the sling at the top of the swing.', () => at(ball(0.17), 0.55, -0.82, 0), { to: [0.9, 0.75, 0] }),
    ],
  },
  {
    slug: 'printing-press', title: 'Printing press', category: 'History', article: 'Printing press', tint: 'sun', axis: 'y', view: [30, 16],
    summary: 'Ink, paper and a good hard squeeze. Books were never rare again.',
    what: 'A mechanical device that applies pressure to an inked surface resting on paper or cloth, and so transfers the ink.',
    parts: [
      p('Bed', 'wood', 'A flat table that slides under the press and out again.', () => group(box(1.5, 0.14, 2.0, 0, -0.75, 0, undefined, 0.02), ...[-0.5, 0.5].map((x) => box(0.14, 0.12, 2.6, x, -0.89, 0, 'steel', 0.01)))),
      p('Type', 'steel', 'Small metal letters, locked together and covered in ink.', () => group(plate(holed(panel(1.2, 1.4, 0.02), panel(1.06, 1.26, 0.01)), -0.67, -0.53), many(84, (i) => box(0.11, 0.13, 0.07, -0.43 + (i % 7) * 0.143, -0.6, -0.55 + Math.floor(i / 7) * 0.1, undefined, 0.002)))),
      p('Paper', 'paper', 'Laid on the type. It picks up the ink when it is pressed.', () => box(1.25, 0.015, 1.45, 0, -0.5, 0, undefined, 0.002)),
      p('Platen', 'wood-dark', 'A flat block that spreads the push over the whole page.', () => group(box(1.25, 0.16, 1.3, 0, -0.38, 0, undefined, 0.02), box(0.5, 0.18, 0.5, 0, -0.21, 0, undefined, 0.03))),
      p('Screw', 'golden', 'Pull the bar and the screw drives the platen down.', () => group(disc(0.14, -0.11, 1.62), many(9, (i) => ring(0.14, 0.03, 0.85 + i * 0.085)), rod([0.13, 0.25, 0.05], [1.0, 0.25, 0.75], 0.045, 'wood'))),
      p('Frame', 'wood-dark', 'Two posts and a beam. The screw pushes up against it as hard as it pushes down.', () => group(...[-1.1, 1.1].map((x) => box(0.26, 3.0, 0.34, x, 0.2, 0, undefined, 0.03)), plate(holed(panel(1.94, 0.5, 0.02), circle(0.18)), 0.85, 1.2), box(1.94, 0.18, 0.3, 0, -1.1, 0, undefined, 0.02), ...[-1.1, 1.1].map((x) => box(0.34, 0.14, 1.3, x, -1.36, 0, undefined, 0.03))), { to: [0, 0, -1.9] }),
    ],
  },
  {
    slug: 'corn', title: 'Corn on the cob', category: farm, article: 'Corn on the cob', tint: 'cobalt', axis: 'y', view: [20, 12],
    summary: 'Every kernel is a seed, lined up in rows and wrapped for travel.',
    what: 'A cooked ear of sweet corn, eaten straight off the cob. It is picked young, while the inside of the kernels is still milky.',
    parts: [
      p('Stalk', 'leaf', 'Joined the ear to the plant.', () => lathe([[0, -1.8], [0.16, -1.8], [0.16, -1.55], [0.5, -1.33], [0, -1.33]])),
      p('Husk', 'green', 'Green leaves, folded tightly round the ear until you peel them.', () => around(7, () => at(blade(0.62, 1.7, 0.025, 0.6), 0, -1.32, 0.49)), { count: 7 }),
      p('Cob', 'cream', 'The core that the kernels grow on. You do not eat it.', () => lathe(soft([[0, -1.28], [0.26, -1.25], [0.3, -0.6], [0.28, 0.4], [0.17, 1.1], [0, 1.25]]))),
      p('Kernels', 'yellow', 'Soft and sweet while they are young.', () => many(330, (i) => { const [c, k] = [i % 15, Math.floor(i / 15)]; const y = -1.15 + k * 0.107; const s = Math.min(1, 1.25 - (k / 21) ** 3 * 0.75); const a = (c / 15) * Math.PI * 2; const r = 0.385 * s; return at(turn(mesh(new THREE.IcosahedronGeometry(1, 1).scale(0.09, 0.06, 0.082 * s)), 0, -a, 0), r * Math.cos(a), y, r * Math.sin(a)); })),
      p('Silk', 'cream', 'Fine threads. Each one led to a single kernel.', () => many(22, (i) => { const a = i * 2.4; const r = 0.1 + chance(i) * 0.3; return wire([[0.05 * Math.cos(a), 1.32, 0.05 * Math.sin(a)], [r * 0.6 * Math.cos(a), 1.6, r * 0.6 * Math.sin(a)], [r * Math.cos(a), 1.65 + chance(i + 40) * 0.25, r * Math.sin(a)]], 0.009); })),
    ],
  },
  {
    slug: 'pineapple', title: 'Pineapple', category: farm, article: 'Pineapple', tint: 'pink', axis: 'y', view: [28, 14],
    summary: 'Not one fruit but many, grown together and wearing a wig.',
    what: 'A tropical plant with an edible fruit, native to South America and grown there for many centuries.',
    parts: [
      p('Skin', 'orange', 'Every bump was once a flower.', () => group(shell(0.88, 0.82, undefined, 1.32), many(96, (i) => { const [c, k] = [i % 12, Math.floor(i / 12)]; const a = Math.PI + ((c + 0.5 + (k % 2) * 0.35) / 12) * Math.PI * 1.48; const e = (-0.4 + k * 0.115) * Math.PI; return at(ball(0.075), 0.89 * Math.cos(e) * Math.cos(a), 1.17 * Math.sin(e), -0.89 * Math.cos(e) * Math.sin(a)); }, 'wood-dark'))),
      p('Flesh', 'yellow', 'The part you eat.', () => shell(0.8, 0.22, undefined, 1.3)),
      p('Core', 'cream', 'Tough. It is the stem, running right through the fruit.', () => disc(0.17, -0.95, 0.95)),
      p('Crown', 'green', 'Plant it and it can grow into a new pineapple.', () => many(3, (k) => around(9 - k * 2, () => at(blade(0.26 - k * 0.03, 0.95 + k * 0.22, 0.03, 0.72 - k * 0.27), 0, 1.13, 0.17 - k * 0.05)))),
    ],
  },
  {
    slug: 'apple', title: 'Apple', category: farm, article: 'Apple', tint: 'leaf', axis: 'y', view: [30, 16],
    summary: 'Cut one across the middle and you will find a star.',
    what: 'The round fruit of an apple tree. The tree came from Central Asia, where its wild ancestor still grows.',
    parts: (() => {
      const side = (k: number) => soft([[0, -0.72], [0.18, -0.8], [0.45, -0.82], [0.85, -0.45], [1.03, 0.15], [0.85, 0.66], [0.45, 0.8], [0.14, 0.66], [0, 0.5]], 44).map(([r, y]): Point => [r * k, y * k]);
      const inner = side(0.96).reverse();
      const hollow = soft([[0, 0.3], [0.2, 0.2], [0.3, 0], [0.2, -0.22], [0, -0.34]], 20);
      return [
        p('Skin', 'red', 'Thin, waxy and full of colour. Drawn cut open here.', () => lathe([...side(1), ...inner], undefined, OPEN)),
        p('Flesh', 'cream', 'Crisp and juicy. It turns brown when the air gets to it.', () => lathe([...side(0.95), ...hollow], undefined, OPEN)),
        p('Core', 'golden', 'Five little rooms with papery walls.', () => many(5, (i) => { const m = turn(board(poly(soft([[0, -0.24], [0.16, -0.12], [0.2, 0.04], [0.1, 0.18], [0, 0.24]], 14)), -0.012, 0.012), 0, (i / 5) * Math.PI * 2, 0); return m; })),
        p('Seeds', 'chocolate', 'A tree grown from one will not give the same apple.', () => around(5, () => at(turn(ball(0.055, undefined, 0.6, 1.4, 0.45), 0, 0, -0.2), 0.11, 0.0, 0.05)), { count: 5 }),
        p('Stalk', 'wood-dark', 'Held the apple on the branch.', () => wire([[0, 0.56, 0], [0.02, 0.8, 0], [0.09, 1.1, 0]], 0.032)),
        p('Leaf', 'green', 'Makes the sugar that ends up in the fruit.', () => at(turn(blade(0.36, 0.7, 0.02, 0.15), 0, 0, -1.0), 0.13, 1.02, 0)),
      ];
    })(),
  },
  {
    slug: 'greenhouse', title: 'Greenhouse', category: farm, article: 'Greenhouse', tint: 'sun', axis: 'y', view: [34, 20],
    summary: 'A frame full of glass that lets the light in and keeps the warmth.',
    what: 'A structure for growing plants in controlled warmth and humidity. Clear walls let sunlight in and hold the heat.',
    parts: (() => {
      const gable = (k: number): Point[] => [[-1.1 * k, -0.7], [1.1 * k, -0.7], [1.1 * k, 0.4 * k], [0, 1.15 * k], [-1.1 * k, 0.4 * k]];
      const zs = [-1.5, -0.75, 0, 0.75, 1.5];
      return [
        p('Base', 'brick', 'Keeps the frame dry and level.', () => plate(holed(panel(2.4, 3.3, 0.02), panel(2.0, 2.9, 0.02)), -0.95, -0.71)),
        p('Beds', 'soil', 'Warm soil means an early start.', () => group(...[-0.62, 0.62].map((x) => box(0.7, 0.2, 2.8, x, -0.83, 0, undefined, 0.02)))),
        p('Plants', 'green', 'Safe from wind, frost and heavy rain.', () => many(60, (i) => { const j = Math.floor(i / 6); return at(turn(blade(0.16, 0.42 + chance(j) * 0.35, 0.015, 0.2), 0, (i % 6) * 1.047, 0), j % 2 ? 0.62 : -0.62, -0.72, -1.15 + Math.floor(j / 2) * 0.57); }), { count: 10 }),
        p('Frame', 'white', 'Thin, so that it blocks as little light as possible.', () => many(8, (i) => i < 5 ? board(holed(poly(gable(1)), poly([[-1.03, -0.63], [1.03, -0.63], [1.03, 0.36], [0, 1.06], [-1.03, 0.36]])), zs[i] - 0.035, zs[i] + 0.035) : box(0.07, 0.07, 3.0, [-1.065, 0, 1.065][i - 5], [0.4, 1.1, 0.4][i - 5], 0, undefined, 0.01))),
        p('Glass', 'glass', 'Sunlight comes in easily. The warm air cannot get out.', () => group(...[-1, 1].flatMap((s) => [box(0.02, 1.06, 3.0, s * 1.12, -0.15, 0, undefined, 0.004), turn(box(1.33, 0.02, 3.0, s * 0.57, 0.79, 0, undefined, 0.004), 0, 0, -s * 0.598)]), board(poly(gable(1)), -1.57, -1.55)), { to: [0, 2.3, 0] }),
        p('Door', 'glass', 'Opened on hot days to let some heat out.', () => group(board(panel(0.72, 1.4, 0.01, 0, 0.0), 1.56, 1.58), board(holed(panel(0.8, 1.48, 0.02, 0, 0), panel(0.68, 1.36, 0.01, 0, 0)), 1.55, 1.61, 'white')), { to: [0, 0.6, 1.0] }),
      ];
    })(),
  },
  {
    slug: 'wheelbarrow', title: 'Wheelbarrow', category: farm, article: 'Wheelbarrow', tint: 'sky', axis: 'x', view: [30, 18],
    summary: 'The wheel carries most of it. You only think you are strong.',
    what: 'A small hand-propelled vehicle, usually with one wheel, pushed and guided by one person with two handles.',
    parts: [
      p('Handles', 'wood', 'Long, so that lifting the load is easier.', () => many(2, (i) => { const s = i ? 1 : -1; return rod([-2.1, 0.05, s * 0.5], [1.45, -0.55, s * 0.2], 0.055); }), { count: 2, to: [0, 0, 0] }),
      p('Grips', 'black', 'Soft, and they do not slip.', () => many(2, (i) => { const s = i ? 1 : -1; return rod([-2.55, 0.125, s * 0.538], [-2.11, 0.051, s * 0.501], 0.075); }), { count: 2, to: [-0.6, 0.1, 0] }),
      p('Legs', 'steel', 'Hold it level when you let go.', () => group(...[-1, 1].map((s) => wire([[-0.75, -0.25, s * 0.4], [-0.7, -0.9, s * 0.42], [-0.6, -1.17, s * 0.42], [-0.35, -1.17, s * 0.4], [-0.1, -0.36, s * 0.34]], 0.04))), { to: [0, -0.7, 0] }),
      p('Tray', 'green', 'Low at the front, for tipping.', () => { const m = many(2, (i) => i ? plate(holed(panel(1, 1, 0.12), panel(0.94, 0.94, 0.1)), 0.05, 0.75) : plate(panel(1, 1, 0.12), 0, 0.05)); const g = m.geometry.getAttribute('position'); for (let i = 0; i < g.count; i++) { const [x, y, z] = [g.getX(i), g.getY(i), g.getZ(i)]; g.setXYZ(i, x * (1.35 + y * 1.1) + y * 0.15, y + 0.02 - x * 0.24, z * (0.75 + y * 0.6)); } m.geometry.computeVertexNormals(); return m; }, { to: [0, 0.8, 0] }),
      p('Wheel', 'black', 'Right at the front, under the load.', () => at(facing(group(ring(0.36, 0.12), pipe(0.25, 0.08, -0.03, 0.03, 'red'), pipe(0.09, 0.05, -0.12, 0.12, 'steel'))), 1.4, -0.75, 0), { to: [1.0, 0, 0] }),
      p('Axle', 'steel', 'The whole barrow turns about this when you lift.', () => group(rod([1.4, -0.75, -0.27], [1.4, -0.75, 0.27], 0.04), ...[-0.25, 0.25].map((z) => rod([1.4, -0.75, z], [1.38, -0.6, z * 0.9], 0.04))), { to: [1.0, 0, 0.9] }),
    ],
  },
  {
    slug: 'kayak', title: 'Kayak', category: 'Transportation', article: 'Kayak', tint: 'mint', axis: 'y', view: [30, 26],
    summary: 'You do not sit in it so much as wear it.',
    what: 'A small, narrow boat, usually moved by a long paddle with a blade at each end. The word comes from the Inuktitut qajaq.',
    parts: [
      p('Hull', 'red', 'Long and thin, so it slips through the water.', () => boat(-Math.PI / 2, 0)),
      p('Seat', 'black', 'Low down, which keeps the boat steady.', () => group(box(0.55, 0.05, 0.42, 0, -0.2, 0, undefined, 0.02), turn(box(0.05, 0.3, 0.4, -0.3, -0.05, 0, undefined, 0.02), 0, 0, 0.0)), { to: [0, 0.5, 0] }),
      p('Foot rests', 'steel', 'Push on them and your legs help you paddle.', () => many(2, (i) => box(0.05, 0.14, 0.12, 0.95, -0.1, i ? 0.13 : -0.13, undefined, 0.01)), { count: 2, to: [0, 0.5, 0] }),
      p('Deck', 'yellow', 'Keeps the waves out.', () => boat(0.005, 1.22), { to: [0, 1.05, 0] }),
      p('Cockpit rim', 'black', 'A skirt round your waist can hook over this and keep the water out.', () => { const m = ring(0.38, 0.03); m.geometry.scale(2.2, 1, 0.42); return at(m, 0, 0.355, 0); }, { to: [0, 1.45, 0] }),
      p('Paddle', 'white', 'One blade for each side, so you never have to swap hands.', () => at(group(rod([-1.5, 0, 0], [1.5, 0, 0], 0.03, 'black'), ...[-1, 1].map((s) => at(plate(panel(0.6, 0.24, 0.11), -0.012, 0.012), s * 1.75, 0, 0))), 0, 0.52, 0), { to: [0, 2.0, 0] }),
    ],
  },
  {
    slug: 'shipping-container', title: 'Shipping container', category: 'Transportation', article: 'Intermodal container', tint: 'cream', axis: 'x', view: [36, 18],
    summary: 'The same box fits a ship, a train and a truck. That is the whole idea.',
    what: 'A large standardised steel container, built so that freight can change between ship, rail and truck without being unpacked.',
    parts: (() => {
      const wave = (length: number, n: number, t: number) => { const top: Point[] = Array.from({ length: n * 4 }, (_, i) => [-length / 2 + (length * i) / (n * 4 - 1), i % 4 === 1 || i % 4 === 2 ? 0.05 : 0]); return poly([...top, ...[...top].reverse().map(([x, y]): Point => [x, y + t])]); };
      return [
        p('Floor', 'wood', 'Strong enough to drive a forklift on.', () => box(3.4, 0.08, 1.3, 0, -0.74, 0, undefined, 0.01), { to: [0, -0.35, 0] }),
        p('Frame', 'blue', 'Takes the weight of the containers stacked on top.', () => group(...[-0.7, 0.7].flatMap((z) => [box(3.6, 0.12, 0.12, 0, -0.82, z, undefined, 0.01), box(3.6, 0.1, 0.1, 0, 0.85, z, undefined, 0.01), ...[-1.8, 1.8].map((x) => box(0.12, 1.6, 0.12, x, 0, z, undefined, 0.01))]), ...[-1.8, 1.8].flatMap((x) => [-0.82, 0.85].map((y) => box(0.12, 0.12, 1.28, x, y, 0, undefined, 0.01)))), { to: [0, 0, 0] }),
        p('Corner castings', 'steel', 'Cranes and locks grab these. They are in the same place on every one.', () => many(8, (i) => box(0.2, 0.18, 0.2, i & 1 ? 1.83 : -1.83, i & 2 ? 0.87 : -0.86, i & 4 ? 0.73 : -0.73, undefined, 0.02)), { count: 8, to: [0, 0, 0] }),
        p('Side walls', 'blue', 'The folds make thin steel stiff.', () => group(...[-0.72, 0.68].map((z) => at(turn(plate(wave(3.46, 16, 0.015), -0.76, 0.8), 0, 0, 0), 0, 0, z + 0.03))), { count: 2, to: [0, 0, -1.5] }),
        p('Roof', 'sky', 'Welded on, and it sheds the rain.', () => board(wave(3.46, 16, 0.015), -0.64, 0.64).translateY(0.88), { to: [0, 0.7, 0] }),
        p('Cargo', 'cardboard', 'Nobody has to touch it until it arrives.', () => many(12, (i) => box(0.72, 0.62, 0.54, -1.2 + (i % 4) * 0.78, i < 8 ? -0.38 : 0.26, i < 4 || i >= 8 ? 0.29 : -0.29, undefined, 0.02)), { count: 12, to: [0, 0, 1.6] }),
        p('Doors', 'blue', 'The long bars lock them top and bottom.', () => group(...[-0.33, 0.33].map((z) => box(0.05, 1.54, 0.63, 1.9, 0.01, z, undefined, 0.01)), ...[-0.48, -0.16, 0.16, 0.48].map((z) => rod([1.95, -0.76, z], [1.95, 0.78, z], 0.022, 'steel'))), { count: 2, to: [1.0, 0, 0] }),
      ];
    })(),
  },
] satisfies Thing[];
