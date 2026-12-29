import * as THREE from 'three';
import {
  around, at, ball, block, board, box, chance, circle, disc, facing, group, holed, LAID, lathe, lying, many, OPEN, 
  type Point, part as p,panel, pipe, plate, poly, ring, rod, shell, soft, type Thing, turn, wire,
} from './kit';

const category = 'Medicine';
const bio = 'Biology and Anatomy';
const TAU = Math.PI * 2;
/** A smooth closed outline through points. */
const blob = (points: Point[]) =>
  new THREE.Shape(
    new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getSpacedPoints(80).slice(0, -1).map((v) => new THREE.Vector2(v.x, v.y)),
  );
const grow = (points: Point[], k: number, cx = 0, cy = 0): Point[] => points.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
/** Half a capsule, open at the bottom, from `y` up. */
const cup = (r: number, t: number, h: number): Point[] => [
  [r - t, 0], [r, 0],
  ...Array.from({ length: 13 }, (_, i): Point => [r * Math.cos((i / 12) * (Math.PI / 2)), h + r * Math.sin((i / 12) * (Math.PI / 2))]),
  ...Array.from({ length: 13 }, (_, i): Point => [(r - t) * Math.sin((i / 12) * (Math.PI / 2)), h + (r - t) * Math.cos((i / 12) * (Math.PI / 2))]),
];
const bean: Point[] = [[0.35, 1.25], [-0.3, 1.2], [-0.8, 0.7], [-0.95, 0], [-0.8, -0.7], [-0.3, -1.2], [0.35, -1.25], [0.72, -0.85], [0.6, -0.4], [0.3, 0], [0.6, 0.4], [0.72, 0.85]];
const lung: Point[] = [[0.35, 1.45], [0.75, 1.0], [1.05, 0.2], [1.2, -0.7], [1.15, -1.25], [0.75, -1.05], [0.32, -0.85], [0.28, 0], [0.2, 0.9]];
const leafShape: Point[] = [[0, 1.5], [0.45, 0.95], [0.75, 0.2], [0.62, -0.6], [0, -1.25], [-0.62, -0.6], [-0.75, 0.2], [-0.45, 0.95]];
const helix = (turns: number, y0: number, y1: number, r: number, spin: number) =>
  Array.from({ length: turns * 12 + 1 }, (_, i): [number, number, number] => {
    const a = (i / 12) * TAU + spin;
    return [r * Math.cos(a), y0 + ((y1 - y0) * i) / (turns * 12), r * Math.sin(a)];
  });

export default [
  {
    slug: 'stethoscope', title: 'Stethoscope', category, article: 'Stethoscope', tint: 'sky', axis: 'y', view: [18, 14],
    summary: 'A disc, a tube and two earpieces. Doctors still listen this way.',
    what: 'A medical device for listening to the sounds inside a body, such as the heart and the breath.',
    parts: [
      p('Diaphragm', 'plastic-ivory', 'Laid on the skin. Sounds from inside the body shake it.', () => at(facing(disc(0.42, 0.13, 0.17)), 0.15, -1.55, 0)),
      p('Chestpiece', 'steel', 'Gathers the sound and sends it into the tube.', () => at(group(facing(lathe([[0, -0.2], [0.24, -0.2], [0.24, -0.08], [0.45, 0.02], [0.45, 0.12], [0, 0.12]])), rod([0, 0.24, -0.1], [0, 0.55, -0.1], 0.05)), 0.15, -1.55, 0)),
      p('Tubing', 'blue', 'Carries the sound as pressure in the air inside.', () => group(wire([[0.15, -0.98, -0.1], [0.2, -0.65, -0.05], [0, -0.3, 0], [0, 0.0, 0]], 0.075), wire([[0, 0.0, 0], [0.12, 0.2, 0], [0.42, 0.45, 0], [0.5, 0.8, 0]], 0.065), wire([[0, 0.0, 0], [-0.12, 0.2, 0], [-0.42, 0.45, 0], [-0.5, 0.8, 0]], 0.065))),
      p('Headset', 'steel', 'Two springy tubes that press the tips into the ears.', () => group(wire([[0.5, 0.82, 0], [0.55, 1.2, 0], [0.48, 1.5, 0], [0.3, 1.66, 0]], 0.04), wire([[-0.5, 0.82, 0], [-0.55, 1.2, 0], [-0.48, 1.5, 0], [-0.3, 1.66, 0]], 0.04))),
      p('Ear tips', 'black', 'Soft, so they seal the ear and keep the room out.', () => many(2, (i) => at(ball(0.085), i ? 0.23 : -0.23, 1.7, 0)), { count: 2 }),
    ],
  },
  {
    slug: 'syringe', title: 'Syringe', category, article: 'Syringe', tint: 'mint', axis: 'x', view: [22, 16],
    summary: 'One of the simplest pumps there is: a tight plunger in a straight tube.',
    what: 'A simple pump with a plunger that fits tightly in a tube called a barrel. It can take in and push out liquid.',
    parts: [
      p('Plunger', 'white', 'Pull it to draw liquid in, and push it to send liquid out.', () => lying(group(disc(0.34, -2.3, -2.22), box(0.32, 1.95, 0.05, 0, -1.24, 0), box(0.05, 1.95, 0.32, 0, -1.24, 0)))),
      p('Seal', 'rubber', 'Rubber that touches the wall all the way round.', () => lying(lathe([[0, -0.25], [0.215, -0.25], [0.215, -0.18], [0.19, -0.14], [0.215, -0.1], [0.215, -0.02], [0, 0.08]]))),
      p('Liquid', 'water', 'Moves only when the plunger does.', () => lying(disc(0.21, 0.1, 0.78))),
      p('Barrel', 'plastic-clear', 'Marked, so the dose can be read.', () => lying(group(lathe([[0.22, -1.3], [0.27, -1.3], [0.27, 0.86], [0.09, 0.92], [0.09, 1.15], [0.04, 1.15], [0.04, 0.88], [0.22, 0.82]], undefined, LAID), plate(holed(panel(0.95, 0.46, 0.2), circle(0.22)), -1.36, -1.3)))),
      p('Hub', 'orange', 'Joins the needle to the barrel.', () => lying(lathe([[0.095, 0.95], [0.15, 0.95], [0.13, 1.2], [0.05, 1.5], [0.018, 1.5], [0.018, 1.17], [0.095, 1.16]]))),
      p('Needle', 'steel', 'A fine tube, cut at a slant so that it goes in easily.', () => lying(disc(0.014, 1.2, 2.4))),
    ],
  },
  {
    slug: 'hip-replacement', title: 'Hip replacement', category, article: 'Hip replacement', tint: 'pink', axis: 'y', view: [22, 12],
    summary: 'A new ball and a new socket, for a joint that has worn out.',
    what: 'An operation that replaces the hip joint with an implant. A total replacement renews both the socket and the ball.',
    parts: [
      p('Stem', 'titanium', 'Goes down inside the thigh bone and holds the ball.', () => at(group(turn(lathe([[0, -1.9], [0.1, -1.8], [0.24, -0.2], [0.26, 0.1], [0, 0.2]]), 0), rod([0, -0.02, 0], [0.42, 0.52, 0], 0.17, undefined, 0.1)), -0.35, -0.3, 0)),
      p('Head', 'steel', 'The new ball. It is very smooth, so it turns easily.', () => at(ball(0.36), 0.22, 0.42, 0)),
      p('Liner', 'white', 'The slippery surface that the ball moves against.', () => at(turn(lathe(cup(0.46, 0.09, 0)), 0, 0, -0.65), 0.22, 0.42, 0)),
      p('Cup', 'titanium', 'Fixed in the pelvis. Bone can grow into its rough outside.', () => at(turn(group(lathe(cup(0.55, 0.08, 0)), ...[0.3, -0.3].map((a) => rod([0.5 * Math.sin(a), 0.5 * Math.cos(a), 0], [0.82 * Math.sin(a), 0.82 * Math.cos(a), 0], 0.045, 'steel'))), 0, 0, -0.65), 0.22, 0.42, 0)),
    ],
  },
  {
    slug: 'dental-implant', title: 'Dental implant', category, article: 'Dental implant', tint: 'mint', axis: 'y', view: [28, 14],
    summary: 'A screw in the jaw, with a new tooth on top of it.',
    what: 'A device fixed in the bone of the jaw to carry a crown, a bridge or a denture.',
    parts: [
      p('Jaw bone', 'cream', 'Grows tight against the metal, which holds the implant firmly.', () => pipe(0.95, 0.4, -1.7, -0.02, undefined, OPEN)),
      p('Fixture', 'titanium', 'The screw. It does the job of a root.', () => group(lathe([[0, -1.5], [0.18, -1.45], [0.3, -0.7], [0.32, 0.0], [0.12, 0.0], [0.12, -0.5], [0, -0.5]]), many(11, (i) => ring(0.22 + i * 0.011, 0.045, -1.35 + i * 0.12)))),
      p('Gum', 'pink', 'Closes round the neck of the implant.', () => pipe(0.95, 0.4, 0.0, 0.22, undefined, OPEN)),
      p('Abutment', 'golden', 'Joins the screw below to the tooth above.', () => lathe([[0, -0.45], [0.11, -0.45], [0.11, 0.02], [0.32, 0.02], [0.34, 0.25], [0.2, 0.75], [0, 0.75]])),
      p('Crown', 'white', 'The part you see and chew with, made to match the other teeth.', () => lathe([[0.37, 0.26], [0.52, 0.45], [0.6, 0.9], [0.5, 1.2], [0.3, 1.14], [0, 1.08], [0, 0.78], [0.23, 0.78], [0.36, 0.28]], undefined, OPEN)),
    ],
  },
  {
    slug: 'pacemaker', title: 'Pacemaker', category, article: 'Pacemaker', tint: 'tomato', axis: 'z', view: [-34, 18],
    summary: 'A small sealed case that reminds a heart when to beat.',
    what: 'An implanted medical device that sends electrical pulses to the heart so that it contracts and pumps blood.',
    parts: [
      p('Back case', 'titanium', 'A metal the body accepts. It is sealed, because it lives under the skin.', () => board(holed(panel(1.9, 1.6, 0.65), panel(1.8, 1.5, 0.6)), -0.24, -0.02).add(board(panel(1.9, 1.6, 0.65), -0.29, -0.245))),
      p('Battery', 'golden', 'Takes up most of the space, because it has to last for years.', () => board(blob([[-0.75, 0.3], [-0.3, 0.62], [0.0, 0.62], [0.0, -0.62], [-0.4, -0.6], [-0.78, -0.2]]), -0.2, 0.12, undefined, 0.02)),
      p('Circuit', 'green', 'Listens to the heart. In a common setting it sends a pulse only when one is missing.', () => group(board(panel(0.66, 1.0, 0.12, 0.42, 0), -0.1, -0.05), box(0.3, 0.3, 0.08, 0.38, 0.15, 0, 'black'), box(0.18, 0.14, 0.06, 0.55, -0.25, -0.01, 'black'), box(0.1, 0.2, 0.06, 0.28, -0.25, -0.01, 'steel'))),
      p('Header', 'plastic-clear', 'Clear, so the surgeon can see that the leads are pushed all the way in.', () => box(1.2, 0.42, 0.36, 0.1, 1.02, 0, undefined, 0.1)),
      p('Leads', 'blue', 'Thin wires that go through a vein to the heart.', () => group(...[0.95, 1.12].map((y, i) => group(rod([0.35, y, 0.0], [0.72, y, 0], 0.04, 'steel'), wire([[0.72, y, 0], [1.3, y + 0.1, 0], [1.65, 0.5 - i * 0.1, 0.1], [1.3 + i * 0.35, -0.6, 0.1], [1.45 + i * 0.35, -1.5, 0]], 0.045), at(ball(0.06, 'steel'), 1.45 + i * 0.35, -1.55, 0)))), { count: 2, to: [1.2, 0, 0] }),
      p('Front case', 'titanium', 'Welded to the back all the way round.', () => board(holed(panel(1.9, 1.6, 0.65), panel(1.8, 1.5, 0.6)), -0.01, 0.2).add(board(panel(1.9, 1.6, 0.65), 0.205, 0.25))),
    ],
  },
  {
    slug: 'capsule', title: 'Capsule', category, article: 'Capsule (pharmacy)', tint: 'sun', axis: 'x', view: [24, 20],
    summary: 'A shell that keeps the medicine in until it has been swallowed.',
    what: 'A stable shell that holds a medicine, so that it can be taken by mouth. Hard ones come in two halves.',
    parts: [
      p('Body', 'white', 'The longer half. It is filled first.', () => at(turn(lathe(cup(0.54, 0.05, 1.05), undefined, [Math.PI, Math.PI * 2.5]), 0, 0, Math.PI / 2), 0.25, 0, 0)),
      p('Medicine', 'orange', 'Small grains. The shell dissolves and lets them go.', () => many(90, (i) => { const a = chance(i) * TAU; const r = 0.39 * Math.sqrt(chance(i + 200)); return at(ball(0.075), -1.15 + (i / 90) * 1.75, r * Math.cos(a), r * Math.sin(a)); })),
      p('Cap', 'red', 'Slides over the body and closes it.', () => at(lying(lathe(cup(0.6, 0.05, 0.75), undefined, LAID)), -0.05, 0, 0)),
    ],
  },
  {
    slug: 'inhaler', title: 'Inhaler', category, article: 'Metered-dose inhaler', tint: 'cobalt', axis: 'y', view: [32, 14],
    summary: 'Press, and it lets out one measured dose for you to breathe in.',
    what: 'A device that delivers a set amount of medicine to the lungs as a short burst of aerosol.',
    parts: [
      p('Cap', 'sky', 'Keeps dust out of the mouthpiece.', () => at(turn(block(0.72, 0.55, 0.12, 0.05), 0, Math.PI / 2, 0), 1.24, -1.02, 0), { to: [0.9, 0, 0] }),
      p('Actuator', 'blue', 'The plastic body. A small nozzle inside turns the liquid to mist.', () => group(pipe(0.52, 0.45, -1.3, 0.55, undefined, OPEN), disc(0.52, -1.38, -1.31), at(turn(board(holed(panel(0.66, 0.5, 0.12), panel(0.56, 0.4, 0.09)), 0, 0.7), 0, Math.PI / 2, 0), 0.46, -1.02, 0), disc(0.14, -1.3, -0.98), rod([0.14, -1.1, 0], [0.2, -1.1, 0], 0.03))),
      p('Valve', 'white', 'Measures out one dose, and refills itself for the next.', () => group(disc(0.05, -0.96, -0.68), disc(0.24, -0.67, -0.5))),
      p('Canister', 'steel', 'Holds the medicine and the gas that pushes it out.', () => lathe([[0, -0.48], [0.3, -0.48], [0.33, -0.4], [0.27, -0.28], [0.4, -0.1], [0.4, 1.2], [0.32, 1.32], [0, 1.28]])),
    ],
  },
  {
    slug: 'otoscope', title: 'Otoscope', category, article: 'Otoscope', tint: 'leaf', axis: 'y', view: [-38, 12],
    summary: 'A light, a lens and a small cone, for looking into an ear.',
    what: 'A medical device used to examine the ear canal and the eardrum.',
    parts: [
      p('Handle', 'black', 'Holds the batteries.', () => group(pipe(0.27, 0.22, -1.85, 0.1, undefined, OPEN), disc(0.27, -1.95, -1.86, 'steel'), many(6, (i) => ring(0.272, 0.014, -1.65 + i * 0.12)))),
      p('Batteries', 'orange', 'Power for the lamp.', () => many(2, (i) => disc(0.19, -1.8 + i * 0.95, -0.9 + i * 0.95)), { count: 2, to: [1.2, 0, 0] }),
      p('Lamp', 'light', 'Shines down the cone, along the line of sight.', () => group(disc(0.1, 0.16, 0.4, 'steel'), at(ball(0.09), 0, 0.46, 0))),
      p('Head', 'steel', 'Holds everything in line.', () => at(group(facing(pipe(0.36, 0.28, -0.3, 0.3)), pipe(0.2, 0.14, -0.7, -0.33)), 0, 0.82, 0)),
      p('Speculum', 'black', 'The cone that goes in the ear. It is changed for each patient.', () => at(facing(lathe([[0.27, 0.32], [0.33, 0.32], [0.09, 1.2], [0.05, 1.2]])), 0, 0.82, 0), { to: [0, 0.2, 1.1] }),
      p('Lens', 'glass', 'Makes the eardrum look larger.', () => at(facing(disc(0.35, -0.4, -0.32)), 0, 0.82, 0), { to: [0, 0.2, -0.9] }),
    ],
  },
  {
    slug: 'pulse-oximeter', title: 'Pulse oximeter', category, article: 'Pulse oximetry', tint: 'sky', axis: 'y', view: [34, 18],
    summary: 'It shines a light through your finger and reads the oxygen in your blood.',
    what: 'A device that measures how much oxygen the blood is carrying, without breaking the skin.',
    parts: [
      p('Lower jaw', 'white', 'Clips under the finger.', () => group(box(0.09, 0.8, 0.5, 0.8, 0, 0, undefined, 0.02), plate(panel(1.7, 0.95, 0.25), -0.72, -0.42, undefined, 0.05), at(box(1.2, 0.06, 0.7, 0.1, -0.39, 0, 'rubber', 0.02), 0.1, -0.385, 0))),
      p('Sensor', 'black', 'Catches the light that gets through.', () => box(0.22, 0.05, 0.22, 0.15, -0.325, 0, undefined, 0.01)),
      p('Finger', 'cream', 'Blood with oxygen in it lets different light through than blood without.', () => lying(lathe([[0, -1.9], [0.27, -1.9], [0.28, 0.35], [0.22, 0.6], [0.1, 0.72], [0, 0.74]]))),
      p('Lights', 'red', 'Two colours, one of them infrared, which we cannot see.', () => box(0.22, 0.05, 0.22, 0.15, 0.325, 0, undefined, 0.01)),
      p('Upper jaw', 'white', 'Holds the electronics.', () => group(plate(panel(1.7, 0.95, 0.25), 0.42, 0.78, undefined, 0.05), box(1.2, 0.06, 0.7, 0.1, 0.385, 0, 'rubber', 0.02))),
      p('Display', 'screen', 'Shows the oxygen and the pulse.', () => group(plate(panel(1.0, 0.62, 0.08), 0.79, 0.82), ...[0, 1].map((i) => box(0.26, 0.012, 0.1, -0.2 + i * 0.4, 0.828, 0.0, i ? 'green' : 'sky', 0.004)))),
    ],
  },
  {
    slug: 'stent', title: 'Stent', category, article: 'Stent', tint: 'tomato', axis: 'x', view: [28, 18],
    summary: 'A folded mesh goes in thin, opens up, and keeps the way clear.',
    what: 'A tube of metal or polymer, placed inside a vessel of the body to keep the passage open.',
    parts: [
      p('Guide wire', 'steel', 'Goes in first. Everything else slides along it.', () => rod([-2.5, 0, 0], [2.2, 0, 0], 0.02), { to: [0, 0.95, 0] }),
      p('Balloon', 'sky', 'Pumped up to press the mesh open. Then it is taken out again.', () => lying(lathe([[0.03, -1.25], [0.08, -1.25], [0.34, -0.85], [0.34, 0.85], [0.08, 1.25], [0.03, 1.25]]))),
      p('Mesh', 'steel', 'Stays behind and holds the wall back.', () => lying(group(...Array.from({ length: 9 }, (_, k) => wire(Array.from({ length: 24 }, (_, i): [number, number, number] => { const a = (i / 24) * TAU; return [0.4 * Math.cos(a), -0.8 + k * 0.2 + (i % 2 ? 0.095 : -0.095), 0.4 * Math.sin(a)]; }), 0.018, undefined, true))))),
      p('Plaque', 'yellow', 'Fat, cholesterol and calcium that had built up and narrowed the vessel.', () => lying(lathe([[0.45, -0.7], [0.55, -0.7], [0.55, 0.7], [0.45, 0.7], [0.43, 0]], undefined, LAID))),
      p('Artery', 'artery', 'Blood can pass again.', () => lying(pipe(0.72, 0.57, -1.7, 1.7, undefined, LAID))),
    ],
  },
  {
    slug: 'iv-drip', title: 'IV drip', category, article: 'Intravenous therapy', tint: 'lilac', axis: 'y', view: [24, 10],
    summary: 'A bag hung high, a slow drip, and gravity does the rest.',
    what: 'Intravenous therapy gives fluids, medicine or nutrients directly into a vein.',
    parts: [
      p('Tube', 'plastic-clear', 'Carries the fluid to the arm.', () => wire([[0, -0.75, 0], [0, -1.1, 0], [0.35, -1.6, 0], [0.8, -1.4, 0], [0.7, -0.9, 0], [0.4, -1.1, 0], [0.5, -2.1, 0]], 0.03)),
      p('Clamp', 'blue', 'A small wheel pinches the tube and sets how fast it drips.', () => at(group(box(0.2, 0.3, 0.12, 0, 0, 0.12), facing(disc(0.09, 0.19, 0.24, 'white'))), 0, -0.92, 0), { to: [-0.9, 0, 0] }),
      p('Drip chamber', 'plastic-clear', 'You count the drops here. It also traps air bubbles.', () => group(lathe([[0.03, -0.72], [0.15, -0.65], [0.15, -0.2], [0.05, -0.15], [0.05, -0.18], [0.12, -0.22], [0.12, -0.62], [0.03, -0.68]], undefined, OPEN), disc(0.11, -0.62, -0.5, 'water'), at(ball(0.03, 'water'), 0, -0.35, 0))),
      p('Bag', 'plastic-clear', 'Soft, so it can empty without letting air in.', () => group(board(panel(1.05, 1.55, 0.2, 0, 0.75), -0.16, 0.16, undefined, 0.07), disc(0.06, -0.12, -0.03, 'white'))),
      p('Label', 'white', 'Says what is inside, and how much.', () => group(board(panel(0.7, 0.6, 0.04, 0, 0.85), 0.17, 0.18), ...[0, 1, 2].map((i) => box(0.46 - i * 0.1, 0.05, 0.006, -i * 0.05, 1.0 - i * 0.14, 0.184, i ? 'grey' : 'red', 0.002))), { to: [0, 0.4, 0.9] }),
      p('Hook', 'steel', 'Hangs it above the patient.', () => wire([[0, 1.55, 0], [0, 1.85, 0], [0.12, 2.0, 0], [0.26, 1.9, 0], [0.26, 1.75, 0]], 0.03)),
    ],
  },
  {
    slug: 'surgical-mask', title: 'Surgical mask', category, article: 'Surgical mask', tint: 'mint', axis: 'z', view: [-38, 14],
    summary: 'Three thin layers between one breath and the next.',
    what: 'Protective equipment used in health care: a barrier across the airflow in and out of the mouth and nose.',
    parts: (() => {
      const flip = (z: number) => group(plate(poly([[-1.1, -z], [-1.1, -z - 0.03], [-0.5, -z - 0.31], [0, -z - 0.41], [0.5, -z - 0.31], [1.1, -z - 0.03], [1.1, -z], [0.5, -z - 0.28], [0, -z - 0.38], [-0.5, -z - 0.28]]), -0.6, 0.6));
      return [
        p('Ear loops', 'white', 'Stretchy, to keep the edges close to the face.', () => group(...[-1, 1].map((s) => wire([[s * 1.12, 0.5, -0.02], [s * 1.5, 0.35, -0.5], [s * 1.6, 0, -0.7], [s * 1.5, -0.35, -0.5], [s * 1.12, -0.5, -0.02]], 0.025))), { count: 2 }),
        p('Inner layer', 'white', 'Soft, and takes up the moisture of the breath.', () => flip(0)),
        p('Filter layer', 'grey', 'Very fine fibres that catch droplets and particles.', () => flip(0.045)),
        p('Outer layer', 'sky', 'Keeps splashes out. The folds let it open to cover the chin.', () => group(flip(0.09), ...[-0.3, 0, 0.3].map((y) => wire([[-1.08, y, 0.14], [-0.5, y, 0.42], [0, y, 0.52], [0.5, y, 0.42], [1.08, y, 0.14]], 0.012, 'white')))),
        p('Nose wire', 'steel', 'Bends to the shape of the nose.', () => wire([[-0.42, 0.53, 0.5], [0, 0.53, 0.56], [0.42, 0.53, 0.5]], 0.028)),
      ];
    })(),
  },
  {
    slug: 'brain', title: 'Brain', category: bio, article: 'Human brain', tint: 'pink', axis: 'y', view: [62, 14],
    summary: 'Three parts: one to think, one to balance, one to keep you breathing.',
    what: 'The central organ of the nervous system. It consists of the cerebrum, the brainstem and the cerebellum.',
    parts: (() => {
      const folds = (side: number) => many(1, () => { const g = new THREE.IcosahedronGeometry(1, 40); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)]; const w = 1 - 0.045 * Math.abs(Math.sin(7 * y + 3 * Math.sin(4 * z) + 2 * Math.cos(5 * x))) - 0.035 * Math.abs(Math.sin(8 * z + 3 * Math.sin(5 * y + side))); q.setXYZ(i, side * 0.36 + x * 0.33 * w, 0.35 + Math.max(y, -0.55) * 0.78 * w, z * 1.08 * w); } g.computeVertexNormals(); const m = ball(0.2); m.geometry = g; return m; });
      return [
        p('Brainstem', 'cream', 'Joins the brain to the spinal cord, and runs the breath and the heartbeat.', () => turn(lathe(soft([[0, -1.5], [0.12, -1.48], [0.14, -0.9], [0.25, -0.6], [0.2, -0.3], [0, -0.26]], 30)), 0.12)),
        p('Cerebellum', 'orange', 'Keeps movement smooth and the body in balance.', () => group(many(9, (i) => at(ball(1, undefined, 0.6 * Math.sin(((i + 1.5) / 11) * Math.PI), 0.075, 0.36 * Math.sin(((i + 1.5) / 11) * Math.PI)), 0, -0.72 + i * 0.06, -0.62))), { to: [0, 0.1, -1.1] }),
        p('Left half', 'pink', 'Each half of the cerebrum runs the opposite side of the body.', () => folds(-1), { to: [-0.9, 0.7, 0] }),
        p('Right half', 'pink', 'The folds make room for more surface inside the skull.', () => folds(1), { to: [0.9, 0.7, 0] }),
      ];
    })(),
  },
  {
    slug: 'skin', title: 'Skin', category: bio, article: 'Human skin', tint: 'cream', axis: 'y', view: [34, 20],
    summary: 'Your largest organ, in layers: a wall outside, and the plumbing beneath.',
    what: 'The outer covering of the body. It guards the muscles, bones and organs beneath it.',
    parts: [
      p('Fat layer', 'yellow', 'Padding, warmth and a store of energy.', () => many(75, (i) => at(ball(0.21, undefined, 1, 0.95, 1), -0.84 + (i % 5) * 0.42, -1.35 + Math.floor(i / 25) * 0.34, -0.84 + (Math.floor(i / 5) % 5) * 0.42))),
      p('Blood vessels', 'artery', 'Bring food, and let heat out when you are hot.', () => group(rod([-1.05, -0.36, 0.72], [1.05, -0.36, 0.72], 0.045), rod([-1.05, -0.36, 0.55], [1.05, -0.36, 0.55], 0.045, 'vein')), { to: [0, -0.15, 1.1] }),
      p('Dermis', 'pink', 'The thick middle. It makes the skin strong and stretchy.', () => box(2.1, 0.85, 2.1, 0, 0.13, 0, undefined, 0.02)),
      p('Hairs', 'black', 'Each one grows from a pit in the dermis.', () => many(4, (i) => turn(rod([-0.7 + i * 0.48, 0.92, 0.6 - i * 0.4], [-0.45 + i * 0.48, 1.75, 0.6 - i * 0.4], 0.025, undefined, 0.008), 0)), { count: 4 }),
      p('Epidermis', 'cream', 'The waterproof top. New cells push the old ones up and off.', () => group(box(2.1, 0.14, 2.1, 0, 0.65, 0, 'orange', 0.02), box(2.1, 0.14, 2.1, 0, 0.81, 0, undefined, 0.02)), { to: [0, 1.0, 0] }),
    ],
  },
  {
    slug: 'kidney', title: 'Kidney', category: bio, article: 'Kidney', tint: 'tomato', axis: 'z', view: [-26, 14],
    summary: 'All your blood passes through here, again and again, to be cleaned.',
    what: 'A reddish-brown, bean-shaped organ that filters the blood. People usually have two.',
    parts: [
      p('Back half', 'meat', 'A bean about as long as a computer mouse.', () => board(blob(bean), -0.6, -0.06, undefined, 0.24)),
      p('Cortex', 'muscle', 'The outer layer, where blood is filtered.', () => board(holed(blob(grow(bean, 0.95, 0, 0)), blob(grow(bean, 0.74, 0.05, 0))), -0.05, 0.08)),
      p('Pyramids', 'pink', 'Cones of tiny tubes. They take back more water and make the urine stronger.', () => many(7, (i) => { const a = 1.75 + i * 0.47; return board(poly([[0.3 * Math.cos(a) - 0.06, 0.42 * Math.sin(a)], [0.3 * Math.cos(a) - 0.06 + 0.42 * Math.cos(a - 0.3), 0.42 * Math.sin(a) + 0.44 * Math.sin(a - 0.25)], [0.3 * Math.cos(a) - 0.06 + 0.42 * Math.cos(a + 0.3), 0.42 * Math.sin(a) + 0.44 * Math.sin(a + 0.25)]]), -0.04, 0.12); }), { count: 7 }),
      p('Ureter', 'cream', 'Leads the urine down to the bladder.', () => wire([[0.05, 0.25, 0.16], [0.22, 0.05, 0.18], [0.5, -0.1, 0.18], [0.8, -0.5, 0.1], [0.9, -1.6, 0.05]], 0.09)),
      p('Artery and vein', 'artery', 'Blood in through the red one, and out through the blue.', () => group(wire([[0.35, 0.32, 0.3], [0.8, 0.35, 0.28], [1.5, 0.4, 0.2]], 0.07), wire([[0.35, 0.1, 0.36], [0.8, 0.12, 0.34], [1.5, 0.15, 0.25]], 0.09, 'vein'))),
    ],
  },
  {
    slug: 'lungs', title: 'Lungs', category: bio, article: 'Lung', tint: 'sky', axis: 'y', view: [18, 10],
    summary: 'A tree of air, upside down, inside two soft sponges.',
    what: 'The main organs of breathing. They take oxygen from the air into the blood, and let carbon dioxide out.',
    parts: (() => {
      const half = (s: number) => board(blob(lung.map(([x, y]) => [s * x, y])), -0.42, 0.42, undefined, 0.2);
      return [
        p('Diaphragm', 'muscle', 'A sheet of muscle. When it pulls down, air rushes in.', () => at(lathe([[0, 0.2], [0.6, 0.12], [1.1, -0.1], [1.35, -0.4], [1.35, -0.48], [1.08, -0.2], [0.58, 0.03], [0, 0.1]]).translateY(-1.75), 0, -1.75, 0)),
        p('Left lung', 'pink', 'A little smaller, to leave room for the heart.', () => half(1), { to: [0.9, 0, 0] }),
        p('Right lung', 'pink', 'Soft and full of tiny air sacs.', () => half(-1), { to: [-0.9, 0, 0] }),
        p('Bronchi', 'sky', 'The windpipe splits in two, then again and again.', () => group(...[1, -1].map((s) => group(wire([[0, 1.02, 0], [s * 0.18, 0.75, 0], [s * 0.55, 0.45, 0], [s * 0.72, -0.1, 0]], 0.075), wire([[s * 0.55, 0.45, 0], [s * 0.8, 0.35, 0.1]], 0.045), wire([[s * 0.72, -0.1, 0], [s * 0.95, -0.55, 0.05]], 0.045), wire([[s * 0.72, -0.1, 0], [s * 0.55, -0.6, 0.05]], 0.045)))), { to: [0, 0.55, 0.9] }),
        p('Windpipe', 'white', 'Rings of cartilage hold it open.', () => group(pipe(0.13, 0.1, 1.05, 2.0), many(8, (i) => ring(0.135, 0.035, 1.12 + i * 0.115))), { to: [0, 0.9, 0] }),
      ];
    })(),
  },
  {
    slug: 'spinal-disc', title: 'Spinal disc', category: bio, article: 'Intervertebral disc', tint: 'cream', axis: 'y', view: [32, 18],
    summary: 'The cushion between two bones of your back, with a soft centre.',
    what: 'A disc that lies between two vertebrae. It lets them move a little and takes up shocks.',
    parts: (() => {
      const bone = (y: number) => group(plate(blob([[-0.85, -0.1], [-0.6, -0.55], [0, -0.7], [0.6, -0.55], [0.85, -0.1], [0.55, 0.32], [0, 0.22], [-0.55, 0.32]]), y - 0.4, y + 0.4, undefined, 0.06), at(box(0.2, 0.25, 0.42, 0.5, y + 0.1, -0.46, undefined, 0.08), 0.5, y + 0.1, -0.46), at(box(0.2, 0.25, 0.42, -0.5, y + 0.1, -0.46, undefined, 0.08), -0.5, y + 0.1, -0.46), box(1.5, 0.24, 0.2, 0, y + 0.1, -0.74, undefined, 0.09), box(0.16, 0.42, 0.75, 0, y - 0.02, -1.15, undefined, 0.07));
      const outline: Point[] = [[-0.82, -0.1], [-0.58, -0.53], [0, -0.68], [0.58, -0.53], [0.82, -0.1], [0.53, 0.3], [0, 0.2], [-0.53, 0.3]];
      return [
        p('Lower vertebra', 'cream', 'Carries the weight of everything above it.', () => bone(-0.62)),
        p('Soft centre', 'sky', 'A jelly that spreads the load evenly.', () => plate(blob(grow(outline, 0.48, 0, -0.18)), -0.18, 0.18, undefined, 0.05)),
        p('Tough ring', 'pink', 'Many layers of fibre that keep the jelly in.', () => plate(holed(blob(outline), blob(grow(outline, 0.52, 0, -0.18))), -0.2, 0.2, undefined, 0.02)),
        p('Upper vertebra', 'cream', 'Can tilt a little on the cushion below.', () => bone(0.62)),
        p('Spinal cord', 'yellow', 'Runs down behind the discs, inside a tunnel of bone. Low in the back only its nerve roots go on.', () => group(rod([0, -1.4, -0.45], [0, 1.4, -0.45], 0.13)), { to: [0, 0, -1.3] }),
      ];
    })(),
  },
  {
    slug: 'neuron', title: 'Neuron', category: bio, article: 'Neuron', tint: 'lilac', axis: 'x', view: [18, 14],
    summary: 'A cell shaped like a wire, because sending messages is all it does.',
    what: 'An electrically excitable cell that signals to other cells by firing electric pulses.',
    parts: [
      p('Dendrites', 'orange', 'Branches that pick up signals from other cells.', () => group(...[0, 1, 2, 3, 4, 5].map((i) => { const a = 1.15 + i * 0.8; const b = 0.35 * (i % 2 ? 1 : -1); const [c, s] = [Math.cos(a), Math.sin(a)]; const from: [number, number, number] = [-1.5 + 0.36 * c, 0.36 * s, b * 0.4]; const mid: [number, number, number] = [-1.5 + 0.72 * c, 0.72 * s, b]; return group(rod(from, mid, 0.09, undefined, 0.055), rod(mid, [-1.5 + 1.15 * Math.cos(a + 0.22), 1.15 * Math.sin(a + 0.22), b * 1.5], 0.05, undefined, 0.012), rod(mid, [-1.5 + 1.12 * Math.cos(a - 0.25), 1.12 * Math.sin(a - 0.25), b * 1.2], 0.05, undefined, 0.012)); })), { count: 6 }),
      p('Cell body', 'yellow', 'Adds the signals up. If they are strong enough, it fires.', () => at(group(shell(0.42, 0.36), ball(0.17, 'pink')), -1.5, 0, 0)),
      p('Axon', 'orange', 'A long fibre that carries the pulse away.', () => rod([-1.09, 0, 0], [1.75, 0, 0], 0.05)),
      p('Myelin', 'sky', 'Insulation in short lengths. It makes the pulse travel faster.', () => many(5, (i) => at(turn(lathe(soft([[0.055, -0.23], [0.14, -0.2], [0.155, 0], [0.14, 0.2], [0.055, 0.23]], 20)), 0, 0, -Math.PI / 2), -0.75 + i * 0.52, 0, 0)), { count: 5, to: [0, 0.6, 0] }),
      p('Terminals', 'red', 'Pass the message on across a tiny gap.', () => group(...[-0.5, -0.17, 0.17, 0.5].map((y, i) => group(wire([[1.76, 0, 0], [1.95, y * 0.7, 0], [2.25, y, i % 2 ? 0.15 : -0.15]], 0.025), at(ball(0.07), 2.28, y, i % 2 ? 0.15 : -0.15)))), { count: 4 }),
    ],
  },
  {
    slug: 'long-bone', title: 'Long bone', category: bio, article: 'Long bone', tint: 'cream', axis: 'y', view: [28, 12],
    summary: 'Hard outside, spongy at the ends and hollow down the middle.',
    what: 'A bone that is longer than it is wide, such as the thigh bone. Those in the legs carry the weight of the body.',
    parts: [
      p('Lower cartilage', 'sky', 'A smooth cap, so the joint can slide.', () => many(2, (i) => at(ball(0.4, undefined, 1, 0.8, 1.1), i ? 0.3 : -0.3, -1.72, 0))),
      p('Marrow', 'red', 'Fills the hollow. In adults it is mostly fat here. Blood cells are made in the red marrow, in spongy bone.', () => disc(0.17, -1.05, 1.0)),
      p('Compact bone', 'cream', 'Dense and hard. It is drawn cut open here.', () => lathe([[0.18, -1.38], [0.55, -1.38], [0.42, -1.05], [0.29, -0.6], [0.27, 0.4], [0.36, 0.95], [0.46, 1.2], [0.18, 1.2]], undefined, OPEN)),
      p('Spongy bone', 'orange', 'Light struts that spread the load at the ends.', () => group(many(40, (i) => { const a = chance(i) * TAU; const r = 0.38 * Math.sqrt(chance(i + 90)); return at(ball(0.085), r * Math.cos(a), 1.3 + 0.2 * chance(i + 300), r * Math.sin(a)); }))),
      p('Upper cartilage', 'sky', 'The ball that fits the next bone.', () => at(shell(0.5, 0.0, undefined, 0.75, null), 0, 1.92, 0)),
    ],
  },
  {
    slug: 'artery', title: 'Artery', category: bio, article: 'Artery', tint: 'tomato', axis: 'x', view: [30, 18],
    summary: 'A hose with muscles. It stretches with every beat of the heart.',
    what: 'A blood vessel that takes blood away from the heart. Its wall has three layers.',
    parts: [
      p('Red blood cells', 'red', 'Discs with a dip in the middle. They carry the oxygen.', () => many(14, (i) => at(turn(lathe(soft([[0, -0.02], [0.08, -0.04], [0.15, -0.05], [0.18, 0], [0.15, 0.05], [0.08, 0.04], [0, 0.02]], 14), undefined, undefined, 20), chance(i) * 3, 0, chance(i + 50) * 3), -1.6 + i * 0.24, (chance(i + 9) - 0.5) * 0.4, (chance(i + 20) - 0.5) * 0.4)), { count: 14 }),
      p('Inner layer', 'cream', 'Smooth, so the blood slides past.', () => lying(pipe(0.5, 0.45, -1.7, 1.7, undefined, LAID))),
      p('Middle layer', 'muscle', 'Muscle and stretchy fibres. It can squeeze the vessel narrower.', () => lying(group(pipe(0.78, 0.51, -1.45, 1.35, undefined, LAID)))),
      p('Outer layer', 'pink', 'Tough fibres that tie the vessel to what is around it.', () => lying(pipe(0.92, 0.79, -1.2, 0.95, undefined, LAID))),
    ],
  },
  {
    slug: 'dna', title: 'DNA', category: bio, article: 'DNA', tint: 'cobalt', axis: 'x', view: [18, 10],
    summary: 'A twisted ladder with four letters on its rungs. It is the recipe for you.',
    what: 'A polymer of two chains that coil round each other in a double helix. It carries the instructions of living things.',
    parts: (() => {
      const pair = (side: number, f0: 'red' | 'green', f1: 'yellow' | 'sky') => group(...[0, 1].map((k) => many(10, (j) => { const i = j * 2 + k; const a = ((i + 0.5) / 20) * 2 * TAU; const y = -1.8 + ((i + 0.5) / 20) * 3.6; const [c, s] = [Math.cos(a) * side, Math.sin(a) * side]; return rod([0.72 * c, y, 0.72 * s], [0.012 * c, y, 0.012 * s], 0.065); }, k ? f1 : f0)));
      return [
        p('First strand', 'blue', 'Sugar and phosphate, the rail of the ladder.', () => wire(helix(2, -1.8, 1.8, 0.8, 0), 0.085), { to: [-1.3, 0, 0] }),
        p('Its bases', 'red', 'The letters. The order they come in is the message.', () => pair(1, 'red', 'yellow'), { count: 20, to: [-0.55, 0, 0] }),
        p('Matching bases', 'green', 'Each letter fits only one partner: A with T, and C with G.', () => pair(-1, 'green', 'sky'), { count: 20, to: [0.55, 0, 0] }),
        p('Second strand', 'orange', 'Runs the other way. Each strand is enough to rebuild the other.', () => wire(helix(2, -1.8, 1.8, 0.8, Math.PI), 0.085), { to: [1.3, 0, 0] }),
      ];
    })(),
  },
  {
    slug: 'bacterium', title: 'Bacterium', category: bio, article: 'Bacteria', tint: 'leaf', axis: 'x', view: [26, 18],
    summary: 'One cell, no nucleus and, in many kinds, a tail to swim with.',
    what: 'A tiny living thing, often a single cell a few micrometres long. Bacteria were among the first life on Earth.',
    parts: (() => {
      const pill = (r: number, t: number) => { const c = cup(r, t, 0.6); return lying(lathe([...c.slice(1, 15), ...c.slice(15), ...c.slice(15).reverse().map(([x, y]): Point => [x, -y]), ...c.slice(1, 15).reverse().map(([x, y]): Point => [x, -y])], undefined, LAID)); };
      return [
        p('Flagella', 'golden', 'Long tails that spin and push it along.', () => group(...[0, 1, 2].map((k) => wire(Array.from({ length: 24 }, (_, i): [number, number, number] => [-1.36 - i * 0.075, (k - 1) * 0.16 * (1 + i * 0.09) + 0.11 * Math.sin(i * 0.8 + k), 0.11 * Math.cos(i * 0.8 + k)]), 0.025))), { count: 3 }),
        p('DNA', 'blue', 'One tangled loop, loose in the cell. There is no nucleus.', () => wire(Array.from({ length: 40 }, (_, i): [number, number, number] => { const a = (i / 40) * TAU; return [0.55 * Math.sin(a * 3) + 0.12 * Math.cos(a * 7), 0.22 * Math.cos(a * 5), 0.2 * Math.sin(a * 4)]; }), 0.028, undefined, true)),
        p('Ribosomes', 'red', 'Small machines that build proteins.', () => many(50, (i) => { const a = chance(i) * TAU; const r = 0.34 + 0.12 * chance(i + 70); return at(ball(0.035), -0.95 + 1.9 * chance(i + 140), r * Math.cos(a), r * Math.sin(a)); }), { count: 50 }),
        p('Membrane', 'yellow', 'Decides what goes in and out.', () => pill(0.6, 0.05)),
        p('Cell wall', 'leaf', 'Keeps the shape and stops the cell from bursting.', () => pill(0.7, 0.08)),
      ];
    })(),
  },
  {
    slug: 'bacteriophage', title: 'Bacteriophage', category: bio, article: 'Bacteriophage', tint: 'lilac', axis: 'y', view: [28, 12],
    summary: 'It looks like a lunar lander, and it lands on bacteria.',
    what: 'A virus that infects bacteria and multiplies inside them.',
    parts: [
      p('Tail fibres', 'orange', 'Legs that feel for the right kind of bacterium.', () => around(6, () => wire([[0.28, -1.0, 0], [0.75, -0.45, 0], [0.95, -0.4, 0], [1.05, -0.6, 0], [1.35, -1.75, 0]], 0.035)), { count: 6 }),
      p('Base plate', 'golden', 'Locks on to the surface of the cell.', () => plate(new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(0.27 * Math.cos((i * TAU) / 6), 0.27 * Math.sin((i * TAU) / 6)))), -1.12, -0.98)),
      p('Sheath', 'sky', 'Shortens like a spring and drives the tube in.', () => group(pipe(0.17, 0.1, -0.97, 0.22), many(10, (i) => ring(0.17, 0.05, -0.9 + i * 0.118)))),
      p('Tube', 'white', 'The DNA goes down through it, into the bacterium.', () => pipe(0.085, 0.045, -1.3, 0.3), { to: [0.9, 0, 0] }),
      p('DNA', 'red', 'The only thing that goes in. It can make the cell build more phages.', () => wire(Array.from({ length: 60 }, (_, i): [number, number, number] => { const a = i * 0.62; const y = i / 59; const r = 0.42 * Math.sin(0.35 + y * 2.4); return [r * Math.cos(a), 0.72 + y * 0.95, r * Math.sin(a)]; }), 0.035)),
      p('Head', 'pink', 'A shell of protein with flat faces.', () => { const m = ball(0.2, undefined); const g = new THREE.IcosahedronGeometry(0.8, 0); g.scale(0.95, 1.1, 0.95); g.translate(0, 1.18, 0); m.geometry = g; return m; }),
    ],
  },
  {
    slug: 'leaf', title: 'Leaf', category: bio, article: 'Leaf', tint: 'leaf', axis: 'z', view: [-34, 20],
    summary: 'A factory as thin as paper. It makes food out of light.',
    what: 'A part of a plant, usually above the ground, specialised for photosynthesis.',
    parts: [
      p('Lower skin', 'leaf', 'Has tiny openings that let gas in and water out.', () => group(board(blob(leafShape), -0.36, -0.3), many(36, (i) => at(ball(0.035, 'grey', 1, 1.6, 0.5), (chance(i) - 0.5) * 0.85, -0.7 + 1.4 * chance(i + 60), -0.37)))),
      p('Spongy layer', 'leaf', 'Loose cells with air between them.', () => many(110, (i) => { const y = -0.95 + 2.1 * chance(i + 40); const w = 0.62 * Math.sin(((y + 1.25) / 2.75) * Math.PI); return at(ball(0.095), (chance(i) - 0.5) * 2 * w, y, -0.18 + 0.02 * chance(i + 9)); })),
      p('Veins', 'cream', 'Bring water in and take sugar away.', () => group(rod([0, -1.95, 0], [0, 1.35, 0], 0.06, undefined, 0.02), ...[0, 1, 2, 3, 4].flatMap((i) => [-1, 1].map((s) => rod([0, -0.75 + i * 0.38, 0], [s * (0.5 - Math.abs(i - 1.6) * 0.09), -0.4 + i * 0.38, 0], 0.03, undefined, 0.01))))),
      p('Palisade layer', 'green', 'Tall cells packed with chlorophyll. Most of the work is done here.', () => { const cells: [number, number][] = []; for (let x = -4; x <= 4; x++) for (let y = -7; y <= 8; y++) { const [px, py] = [x * 0.145, y * 0.145]; if (Math.abs(px) < 0.68 * Math.sin(((py + 1.25) / 2.75) * Math.PI) - 0.05) cells.push([px, py]); } return many(cells.length, (i) => at(turn(lathe([[0, -0.1], [0.05, -0.1], [0.065, -0.05], [0.065, 0.05], [0.05, 0.1], [0, 0.1]], undefined, undefined, 10), Math.PI / 2), cells[i][0], cells[i][1], 0.19)); }),
      p('Upper skin', 'plastic-clear', 'Clear and waxy, so light passes and water does not.', () => board(blob(leafShape), 0.31, 0.36)),
    ],
  },
  {
    slug: 'plant-cell', title: 'Plant cell', category: bio, article: 'Plant cell', tint: 'mint', axis: 'y', view: [32, 34],
    summary: 'A cell with walls, its own water tank and its own solar panels.',
    what: 'The cell of a green plant. Unlike an animal cell it has a wall of cellulose, and plastids for photosynthesis.',
    parts: [
      p('Cell wall', 'leaf', 'Stiff cellulose. It is why a plant can stand without bones.', () => tray(2.8, 2.0, 1.1, 0.12)),
      p('Membrane', 'yellow', 'Lies against the wall and controls what goes through.', () => at(tray(2.52, 1.72, 0.9, 0.05), 0, 0.14, 0)),
      p('Vacuole', 'sky', 'A big bag of water. When it is full, the plant is firm.', () => at(ball(0.5, undefined, 1.25, 0.75, 1.05), 0.35, 0.65, 0.02)),
      p('Nucleus', 'pink', 'Keeps the DNA.', () => at(group(ball(0.28), at(ball(0.11, 'red'), 0.06, 0.24, 0.06)), -0.72, 0.6, -0.35)),
      p('Chloroplasts', 'green', 'Turn light, water and carbon dioxide into sugar.', () => many(6, (i) => { const [x, z] = ([[-1.0, 0.45], [-0.5, 0.58], [-0.95, 0.05], [1.08, 0.52], [1.08, -0.55], [-0.12, -0.66]] as Point[])[i]; return at(ball(0.17, undefined, 1.2, 0.6, 0.75), x, 0.42, z); }), { count: 6 }),
      p('Mitochondria', 'orange', 'Get the energy back out of the sugar.', () => many(3, (i) => at(ball(0.1, undefined, 1.5, 0.8, 0.8), [-0.2, 0.62, -1.08][i], 0.36, [0.66, -0.68, -0.6][i])), { count: 3 }),
    ],
  },
  {
    slug: 'mitochondrion', title: 'Mitochondrion', category: bio, article: 'Mitochondria', tint: 'orange', axis: 'y', view: [28, 26],
    summary: 'A tiny power station with folded walls, inside nearly every cell you have.',
    what: 'A part found in the cells of animals, plants and fungi. It uses oxygen to make ATP, the fuel of the cell.',
    parts: (() => {
      const bowl = (r: number, t: number) => { const m = lathe([...Array.from({ length: 20 }, (_, i): Point => [r * Math.sin((i / 19) * (Math.PI / 2)), -r * Math.cos((i / 19) * (Math.PI / 2))]), ...Array.from({ length: 20 }, (_, i): Point => [(r - t) * Math.cos((i / 19) * (Math.PI / 2)), -(r - t) * Math.sin((i / 19) * (Math.PI / 2))])]); m.geometry.scale(1.8, 1, 1); return m; };
      return [
        p('Outer membrane', 'orange', 'Smooth. It is drawn cut in half here.', () => bowl(0.95, 0.05)),
        p('Inner membrane', 'red', 'The working surface. The space between the two matters.', () => bowl(0.82, 0.06)),
        p('Folds', 'pink', 'Called cristae. Folding makes room for more surface.', () => many(9, (i) => { const x = -1.08 + i * 0.27; const w = Math.sqrt(Math.max(0, 1 - (x / 1.36) ** 2)) * 0.74; return box(0.09, w * 0.75, w * 1.2, x, -w * 0.375 - 0.03, i % 2 ? 0.1 : -0.1, undefined, 0.04); }), { count: 9 }),
        p('DNA', 'blue', 'Its own, separate from the DNA of the cell.', () => many(4, (i) => at(turn(ring(0.075, 0.02), 0.2 * i), -0.95 + i * 0.54 + 0.135, 0.02, 0)), { count: 4 }),
      ];
    })(),
  },
  {
    slug: 'mushroom', title: 'Mushroom', category: bio, article: 'Mushroom', tint: 'tomato', axis: 'y', view: [28, 6],
    summary: 'Only the fruit of the fungus. The rest of it is a web of threads, in the soil or in dead wood.',
    what: 'The fleshy, spore-bearing fruiting body of a fungus, usually grown above the ground.',
    parts: [
      p('Mycelium', 'white', 'The real body of the fungus: threads that feed in soil or dead wood.', () => around(9, (i) => wire([[0.08, -1.42, 0], [0.35, -1.6, 0.05], [0.65 + 0.2 * chance(i), -1.65 - 0.2 * chance(i + 5), 0.15], [1.0 + 0.3 * chance(i + 2), -1.85 - 0.2 * chance(i + 8), -0.05]], 0.02))),
      p('Stem', 'cream', 'Lifts the cap, so the spores can catch the wind.', () => lathe(soft([[0, -1.45], [0.34, -1.35], [0.3, -1.0], [0.21, -0.5], [0.2, 0.05], [0, 0.1]], 34))),
      p('Ring', 'white', 'What is left of a veil that covered the young gills.', () => lathe([[0.23, -0.3], [0.45, -0.42], [0.45, -0.39], [0.23, -0.24]])),
      p('Gills', 'pink', 'Thin blades under the cap. The spores form on them.', () => around(44, () => board(poly([[0.24, 0.15], [1.0, 0.15], [0.9, 0.32], [0.24, 0.42]]), -0.008, 0.008))),
      p('Cap', 'red', 'A roof that keeps the gills dry.', () => group(lathe([[0, 0.46], [0.6, 0.44], [1.0, 0.3], [1.16, 0.14], [1.2, 0.3], [1.05, 0.65], [0.7, 0.95], [0.35, 1.08], [0, 1.12]]), many(13, (i) => { const a = i * 2.4; const t = 0.18 + 0.055 * i; const r = 1.13 * Math.sin(t * 1.2); return at(ball(0.1, undefined, 1, 0.5, 1), r * Math.cos(a), 0.3 + 0.8 * Math.cos(t * 1.25), r * Math.sin(a)); }, 'white'))),
    ],
  },
] satisfies Thing[];

function tray(w: number, d: number, h: number, t: number) {
  return group(plate(panel(w, d, 0.3), 0, t), plate(holed(panel(w, d, 0.3), panel(w - 2 * t, d - 2 * t, 0.24)), t, h));
}
