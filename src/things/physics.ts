import {
  around, at, ball, block, board, box, circle, disc, facing, group, holed, lathe, lying, many, OPEN,
  part as p, panel, pipe, plate, poly, ring, rod, shell, soft, spin, type Thing, turn, wire, X, Y,
  Z,
} from './kit';

const category = 'Physics';
const chem = 'Chemistry';
const TAU = Math.PI * 2;
/** Points spread evenly over a sphere. */
const spread = (n: number, r: number): [number, number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2;
    const a = i * 2.39996;
    const s = Math.sqrt(1 - y * y);
    return [r * s * Math.cos(a), r * y, r * s * Math.sin(a)];
  });
/** The corners of a buckyball: every even permutation of three coordinate patterns, with all signs. */
const bucky = (() => {
  const f = (1 + Math.sqrt(5)) / 2;
  const out: [number, number, number][] = [];
  for (const [a, b, c] of [[0, 1, 3 * f], [1, 2 + f, 2 * f], [f, 2, 2 * f + 1]])
    for (const x of a ? [a, -a] : [0])
      for (const y of [b, -b])
        for (const z of [c, -c]) out.push([x, y, z], [y, z, x], [z, x, y]);
  return out.map((v) => v.map((n) => n * 0.27) as [number, number, number]);
})();
/** Sticks between every pair of atoms closer than `reach`. */
const bonds = (atoms: [number, number, number][], reach: number, r: number) => {
  const pairs = atoms.flatMap((a, i) => atoms.slice(i + 1).filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < reach).map((b) => [a, b]));
  return many(pairs.length, (i) => rod(pairs[i][0], pairs[i][1], r));
};
/** One flat honeycomb sheet of carbon. */
const honeycomb = (y: number, dx: number): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const x = 0.62 * Math.sqrt(3) * (i + j / 2) * 0.72 + dx;
      const z = 0.62 * 1.5 * j * 0.72;
      if (Math.hypot(x - dx, z) < 1.35) out.push([x, y, z], [x, y, z + 0.62 * 0.72]);
    }
  return out;
};

export default [
  {
    slug: 'newtons-cradle', title: "Newton's cradle", category, article: "Newton's cradle", tint: 'sky', axis: 'y', view: [28, 14],
    summary: 'Lift one ball and let go. One ball swings out on the far side, and the rest barely move.',
    what: 'A device that shows the conservation of momentum and of energy with swinging spheres.',
    motion: {
      title: 'Swing', room: 0.3,
      text: 'The ball on the end swings down and stops dead. The push runs through the three in the middle, and the one on the far side swings out just as high.',
      move: (part, t, amount) => {
        // Out and back takes one half of the swing, then it is the turn of the other end.
        const swing = 0.6 * amount * Math.sin((t % 0.6) * (Math.PI / 0.6));
        const right = t % 1.2 < 0.6;
        for (const id of ['balls', 'threads']) {
          spin(part(id).children[0], Z, right ? 0 : -swing, [-0.882, 1.14, 0]);
          spin(part(id).children[4], Z, right ? swing : 0, [0.882, 1.14, 0]);
        }
        return 'One ball in, one ball out.';
      },
    },
    parts: [
      p('Base', 'wood-dark', 'Keeps the frame still, so the swing goes into the balls.', () => box(2.8, 0.16, 1.5, 0, -1.2, 0, undefined, 0.05)),
      p('Balls', 'steel', 'Each one passes the push on to the next. Steel gives nearly all of it back.', () => group(...[-2, -1, 0, 1, 2].map((i) => at(ball(0.22), i * 0.441, -0.5, 0))), { count: 5 }),
      p('Threads', 'white', 'Two to a ball, in a V, so each ball can only swing in one line.', () => group(...[-2, -1, 0, 1, 2].map((i) => many(2, (k) => rod([i * 0.441, -0.28, k ? 0.03 : -0.03], [i * 0.441, 1.14, k ? 0.58 : -0.58], 0.008)))), { count: 10 }),
      p('Frame', 'steel', 'Two rails that hold the threads level.', () => many(2, (i) => { const z = i ? 0.62 : -0.62; return wire([[-1.25, -1.11, z], [-1.25, 1.0, z], [-1.22, 1.12, z], [-1.1, 1.17, z], [1.1, 1.17, z], [1.22, 1.12, z], [1.25, 1.0, z], [1.25, -1.11, z]], 0.035); })),
    ],
  },
  {
    slug: 'gyroscope', title: 'Gyroscope', category, article: 'Gyroscope', tint: 'lilac', axis: 'z', view: [-36, 18],
    summary: 'Tilt the frame any way you like. The spinning wheel keeps pointing where it was.',
    what: 'A spinning wheel used to measure or keep a direction. Its rings, called gimbals, let the axis take any position.',
    motion: {
      title: 'Spin', room: 0.2,
      text: 'The outer ring is tilted back and forth. The spinning wheel resists being turned, so it stays level, and the pivots between the rings let it.',
      move: (part, t, amount) => {
        spin(part('outer-gimbal'), X, 0.7 * amount * Math.sin(t * 2.1));
        spin(part('rotor'), Y, t * 4);
        return 'The outer ring tilts. The wheel stays level.';
      },
    },
    parts: [
      p('Outer gimbal', 'blue', 'Turns inside the stand, on its own pivots.', () => group(facing(ring(1.32, 0.06)), rod([0, 1.38, 0], [0, 1.62, 0], 0.05), rod([0, -1.38, 0], [0, -1.62, 0], 0.05))),
      p('Inner gimbal', 'red', 'Turns inside the outer ring, at right angles to it.', () => group(facing(ring(1.08, 0.05)), rod([1.13, 0, 0], [1.25, 0, 0], 0.04), rod([-1.13, 0, 0], [-1.25, 0, 0], 0.04))),
      p('Rotor', 'brass', 'The heavy wheel. While it spins, its axis resists being turned.', () => turn(group(pipe(0.82, 0.55, -0.16, 0.16), turn(board(holed(circle(0.55), circle(0.14), ...Array.from({ length: 6 }, (_, i) => circle(0.12, 0.35 * Math.cos((i * TAU) / 6), 0.35 * Math.sin((i * TAU) / 6)))), -0.05, 0.05), Math.PI / 2), pipe(0.14, 0.05, -0.2, 0.2)), 0, 0, 0)),
      p('Axle', 'steel', 'The line that the wheel spins about.', () => rod([0, -1.02, 0], [0, 1.02, 0], 0.045)),
    ],
  },
  {
    slug: 'leyden-jar', title: 'Leyden jar', category, article: 'Leyden jar', tint: 'cream', axis: 'y', view: [28, 18],
    summary: 'A jar that stores electric charge, on foil inside the glass and foil outside it.',
    what: 'An early device for storing a high-voltage electric charge between conductors on the inside and the outside of a glass jar.',
    parts: [
      p('Outer foil', 'aluminium', 'One conductor. It holds the opposite charge to the foil inside.', () => group(pipe(0.84, 0.81, -1.2, 0.1, undefined, OPEN), disc(0.84, -1.23, -1.2))),
      p('Chain', 'brass', 'Hangs down to touch the inner foil.', () => many(7, (i) => at(turn(ring(0.055, 0.014, 0, undefined, 1), Math.PI / 2, i % 2 ? Math.PI / 2 : 0), 0, -1.0 + i * 0.095, 0))),
      p('Inner foil', 'aluminium', 'The other conductor. The two foils never touch.', () => group(pipe(0.73, 0.7, -1.08, 0.1, undefined, OPEN), disc(0.7, -1.12, -1.09))),
      p('Jar', 'glass', 'The insulator. The charge cannot cross it.', () => lathe([[0, -1.2], [0.8, -1.2], [0.8, 0.45], [0.55, 0.72], [0.55, 0.95], [0.48, 0.95], [0.48, 0.7], [0.74, 0.42], [0.74, -1.13], [0, -1.13]], undefined, OPEN)),
      p('Lid', 'wood', 'Holds the rod in the middle, away from the glass.', () => pipe(0.62, 0.05, 0.97, 1.12)),
      p('Rod and knob', 'brass', 'Charge goes in here, and comes out here as a spark.', () => group(rod([0, -0.35, 0], [0, 1.52, 0], 0.035), at(ball(0.16), 0, 1.64, 0))),
    ],
  },
  {
    slug: 'van-de-graaff-generator', title: 'Van de Graaff generator', category, article: 'Van de Graaff generator', tint: 'tomato', axis: 'y', view: [30, 12],
    summary: 'A belt carries charge up to a hollow metal ball, a little at a time, until it sparks.',
    what: 'A generator of static electricity. A moving belt piles up charge on a hollow metal terminal that stands on an insulator.',
    parts: [
      p('Base', 'red', 'Holds the motor that drives the belt.', () => group(plate(panel(1.3, 1.1, 0.16), -1.9, -1.5, undefined, 0.03))),
      p('Lower roller', 'steel', 'Turned by the motor. A comb near it puts charge on the belt.', () => rod([-0.24, -1.32, 0], [0.24, -1.32, 0], 0.11)),
      p('Belt', 'orange', 'Made of an insulator, so the charge stays put while it rides up.', () => group(...[-0.13, 0.13].map((z) => box(0.3, 2.0, 0.015, 0, -0.32, z, undefined, 0.005)))),
      p('Upper roller', 'steel', 'Turns the belt back. A second comb takes the charge off here.', () => at(rod([-0.24, 0, 0], [0.24, 0, 0], 0.11), 0, 0.68, 0)),
      p('Column', 'plastic-clear', 'An insulator, so the charge cannot run back down.', () => pipe(0.42, 0.37, -1.5, 0.52, undefined, OPEN)),
      p('Terminal', 'steel', 'The charge spreads over the outside of this ball. It is drawn cut open here.', () => at(lathe([...Array.from({ length: 25 }, (_, i): [number, number] => { const a = -1.05 + (i / 24) * (1.05 + Math.PI / 2); return [0.9 * Math.cos(a), 0.9 * Math.sin(a)]; }), ...Array.from({ length: 25 }, (_, i): [number, number] => { const a = Math.PI / 2 - (i / 24) * (1.05 + Math.PI / 2); return [0.86 * Math.cos(a), 0.86 * Math.sin(a)]; })], undefined, OPEN), 0, 1.1, 0)),
    ],
  },
  {
    slug: 'tesla-coil', title: 'Tesla coil', category, article: 'Tesla coil', tint: 'lilac', axis: 'y', view: [28, 16],
    summary: 'Two coils that never touch, tuned to each other until the air itself lights up.',
    what: 'A transformer that works by resonance, designed by Nikola Tesla in 1891 to make high voltage at a high frequency.',
    parts: [
      p('Base', 'wood', 'Holds the coils apart from everything else.', () => plate(panel(2.2, 2.2, 0.2), -1.7, -1.55, undefined, 0.03)),
      p('Primary coil', 'copper', 'A few thick turns. Current rushing through it stirs the coil above.', () => group(...[0.62, 0.76, 0.9].map((r) => ring(r, 0.04, -1.44)), ...[0, 1, 2, 3].map((i) => turn(box(0.4, 0.06, 0.1, 0.76 * Math.cos((i * TAU) / 4), -1.52, 0.76 * Math.sin((i * TAU) / 4), 'white', 0.01), 0, (-i * TAU) / 4)))),
      p('Former', 'white', 'A plain tube to wind the wire on.', () => pipe(0.29, 0.25, -1.55, 0.95)),
      p('Secondary coil', 'copper-wire', 'Very many turns of thin wire. Its voltage builds up turn by turn.', () => group(pipe(0.32, 0.295, -1.3, 0.8), many(40, (i) => ring(0.322, 0.012, -1.28 + i * 0.053)))),
      p('Top load', 'aluminium', 'A smooth ring that stores charge. The sparks leave from here.', () => group(ring(0.52, 0.2, 1.17), disc(0.4, 1.14, 1.2), disc(0.1, 0.96, 1.14))),
    ],
  },
  {
    slug: 'electromagnet', title: 'Electromagnet', category, article: 'Electromagnet', tint: 'orange', axis: 'y', view: [28, 14],
    summary: 'A magnet with a switch. Stop the current and it lets go.',
    what: 'A magnet whose field is made by an electric current, usually in copper wire wound into a coil around a core.',
    parts: [
      p('Load', 'steel', 'Held for as long as the current flows.', () => group(box(2.1, 0.24, 0.5, 0, -1.3, 0, undefined, 0.03), wire([[-0.12, -1.42, 0], [-0.14, -1.66, 0], [0, -1.8, 0], [0.14, -1.66, 0], [0.12, -1.42, 0]], 0.035))),
      p('Coils', 'copper-wire', 'Every turn adds to the field. More turns, stronger magnet.', () => many(24, (i) => at(ring(0.31, 0.045, -0.9 + (i % 12) * 0.088), i < 12 ? -0.72 : 0.72, 0, 0)), { count: 2 }),
      p('Core', 'steel-lamination', 'Iron gathers the field and makes the magnet far stronger.', () => { const pts: [number, number, number][] = [[-0.72, -1.15, 0], [-0.72, 0.2, 0]]; for (let i = 1; i < 12; i++) { const a = Math.PI - (i / 12) * Math.PI; pts.push([0.72 * Math.cos(a), 0.2 + 0.72 * Math.sin(a), 0]); } return wire([...pts, [0.72, 0.2, 0], [0.72, -1.15, 0]], 0.25); }),
      p('Leads', 'red', 'Bring the current in and take it away again.', () => group(wire([[-0.72, 0.18, 0.32], [-0.9, 0.7, 0.5], [-0.5, 1.4, 0.3], [-0.3, 1.8, 0]], 0.03), wire([[0.72, 0.18, 0.32], [0.9, 0.7, 0.5], [0.5, 1.4, 0.3], [0.3, 1.8, 0]], 0.03, 'black'))),
    ],
  },
  {
    slug: 'transformer', title: 'Transformer', category: 'Electrical Engineering', article: 'Transformer', tint: 'cobalt', axis: 'x', view: [30, 18],
    summary: 'Power crosses from one coil to the other with no wire joining them.',
    what: 'A part that passes electrical energy from one circuit to another through a changing magnetic field, often to change the voltage.',
    parts: [
      p('Primary winding', 'copper-wire', 'A changing current in here makes a changing field in the core.', () => at(group(pipe(0.5, 0.36, -0.7, 0.7), many(14, (i) => ring(0.5, 0.045, -0.65 + i * 0.1))), -0.75, 0, 0)),
      p('Core', 'steel-lamination', 'Thin sheets of steel, stacked. They lead the field through both coils.', () => many(6, (i) => board(holed(panel(2.0, 2.4, 0.03), panel(1.0, 1.5, 0.02)), -0.24 + i * 0.08, -0.17 + i * 0.08))),
      p('Secondary winding', 'red', 'The field makes a voltage here. The number of turns decides how much.', () => at(group(pipe(0.44, 0.36, -0.7, 0.7), many(7, (i) => ring(0.45, 0.07, -0.6 + i * 0.2))), 0.75, 0, 0)),
    ],
  },
  {
    slug: 'prism', title: 'Prism', category, article: 'Dispersive prism', tint: 'pink', axis: 'x', view: [18, 16],
    summary: 'White light goes in. The colours of the rainbow come out, each at its own angle.',
    what: 'A piece of glass that separates light into its colours, because each wavelength is bent by a different amount.',
    parts: [
      p('White light', 'light', 'A mixture of all the colours.', () => rod([-2.2, -0.35, 0], [-0.62, 0.02, 0], 0.035)),
      p('Prism', 'glass', 'Slows each colour by a different amount, so each one bends differently.', () => board(poly([[-1.0, -0.75], [1.0, -0.75], [0, 0.98]]), -0.6, 0.6, undefined, 0.02)),
      p('Spectrum', 'light', 'Red is bent the least and violet the most.', () => group(...(['red', 'orange', 'yellow', 'green', 'sky', 'blue'] as const).map((f, i) => rod([0.6, 0.06 - i * 0.045, 0], [2.3, -0.2 - i * 0.19, 0], 0.022, f, 0.07)))),
    ],
  },
  {
    slug: 'plasma-globe', title: 'Plasma globe', category, article: 'Plasma globe', tint: 'lilac', axis: 'y', view: [28, 12],
    summary: 'Put a finger on the glass and the lightning inside comes to meet it.',
    what: 'A clear glass ball filled with noble gases, with a high-voltage electrode in the middle.',
    parts: [
      p('Base', 'black', 'Holds the electronics that make the high voltage.', () => lathe([[0, -1.75], [0.85, -1.75], [0.85, -1.6], [0.55, -1.1], [0, -1.1]])),
      p('Stem', 'glass', 'Lifts the electrode to the centre and keeps it insulated.', () => lathe([[0, -1.08], [0.16, -1.08], [0.1, 0.02], [0, 0.02]])),
      p('Electrode', 'steel', 'The high voltage is here.', () => at(ball(0.2), 0, 0.23, 0)),
      p('Filaments', 'pink', 'Streams of plasma, from the electrode to the glass.', () => many(16, (i) => { const [x, y, z] = spread(16, 1)[i]; const w = 0.09 * (i % 2 ? 1 : -1); return wire([[x * 0.22, 0.23 + y * 0.22, z * 0.22], [x * 0.5 + w, 0.23 + y * 0.5, z * 0.5 - w], [x * 0.75 - w, 0.23 + y * 0.72 + w, z * 0.75], [x * 1.08, 0.23 + y * 1.0, z * 1.08]], 0.016); }), { count: 16 }),
      p('Globe', 'glass', 'Keeps the gas in. A hand on it draws the plasma over.', () => at(shell(1.22, 1.18, undefined, 1), 0, 0.23, 0)),
    ],
  },
  {
    slug: 'cathode-ray-tube', title: 'Cathode-ray tube', category, article: 'Cathode ray tube', tint: 'mint', axis: 'z', view: [-52, 16],
    summary: 'A television used to be this: a beam of electrons, painting the picture line by line.',
    what: 'A vacuum tube that fires beams of electrons at a phosphorescent screen to draw an image.',
    parts: [
      p('Electron gun', 'steel', 'A hot cathode gives off electrons. The rings speed them up and focus them.', () => facing(group(pipe(0.14, 0.05, -2.0, -1.75), pipe(0.16, 0.06, -1.68, -1.52), pipe(0.16, 0.06, -1.45, -1.2), disc(0.2, -2.16, -2.06, 'black')))),
      p('Deflection coils', 'copper-wire', 'Magnets that steer the beam across and down.', () => facing(group(...[0, 1, 2, 3, 4].map((i) => ring(0.36 + i * 0.05, 0.05, -1.08 + i * 0.09))))),
      p('Beam', 'green', 'Electrons crossing empty space.', () => group(rod([0, 0, -1.15], [0, 0, -0.75], 0.015), rod([0, 0, -0.75], [0.5, 0.35, 0.74], 0.015))),
      p('Glass funnel', 'glass', 'Holds a vacuum, so nothing gets in the way of the beam.', () => facing(lathe([[0.24, -2.0], [0.24, -1.15], [1.35, 0.55], [1.35, 0.75], [1.29, 0.75], [1.29, 0.57], [0.2, -1.12], [0.2, -2.0]], undefined, [Math.PI, Math.PI * 2.5]))),
      p('Phosphor', 'leaf', 'Glows wherever the beam hits it.', () => facing(disc(1.27, 0.78, 0.81))),
      p('Screen', 'glass', 'Thick glass, facing the viewer.', () => facing(lathe([[0, 0.84], [1.35, 0.84], [1.35, 0.95], [0.8, 1.06], [0, 1.1]]))),
    ],
  },
  {
    slug: 'radiometer', title: 'Crookes radiometer', category, article: 'Crookes radiometer', tint: 'sun', axis: 'y', view: [28, 14],
    summary: 'Put it in the sun and the little sails begin to spin, with no motor and no wind.',
    what: 'Also known as a light mill: a set of vanes on a spindle, in a glass bulb with most of the air taken out.',
    parts: [
      p('Foot', 'wood-dark', 'Holds the bulb upright.', () => lathe([[0, -1.8], [0.65, -1.8], [0.6, -1.65], [0.2, -1.5], [0.17, -1.2], [0, -1.2]])),
      p('Spindle', 'steel', 'A needle point, so there is hardly any friction.', () => lathe([[0, -1.18], [0.035, -1.18], [0.03, 0.2], [0, 0.35]])),
      p('Vanes', 'black', 'Dark on one side and light on the other. The dark side gets warmer.', () => group(around(4, () => box(0.46, 0.46, 0.012, 0.55, 0.36, -0.007, undefined, 0.003)), around(4, () => box(0.46, 0.46, 0.012, 0.55, 0.36, 0.007, 'white', 0.003), 'white'), at(ball(0.05, 'glass'), 0, 0.42, 0), around(4, () => rod([0.045, 0.42, 0], [0.32, 0.38, 0], 0.012), 'steel')), { count: 4 }),
      p('Bulb', 'glass', 'Holds a partial vacuum. With full air, the vanes would hardly move.', () => at(shell(1.05, 1.01, undefined, 1.08), 0, 0.3, 0)),
    ],
  },
  {
    slug: 'voltaic-pile', title: 'Voltaic pile', category: chem, article: 'Voltaic pile', tint: 'orange', axis: 'y', view: [28, 14],
    summary: 'The first battery that could give a steady current was a stack of metal discs and wet cloth.',
    what: 'The first battery able to supply a continuous current. Alessandro Volta described it in a paper published in 1800.',
    parts: [
      p('Base', 'wood', 'Holds the stack and the rods.', () => disc(1.0, -1.6, -1.42)),
      p('Zinc discs', 'aluminium', 'One of the two metals. It is slowly used up.', () => many(6, (i) => disc(0.56, -1.4 + i * 0.4, -1.29 + i * 0.4)), { count: 6 }),
      p('Wet cloth', 'felt', 'Soaked in salt water, so charge can pass between the metals.', () => many(6, (i) => disc(0.53, -1.28 + i * 0.4, -1.15 + i * 0.4)), { count: 6 }),
      p('Copper discs', 'copper', 'The other metal. Each layer adds its voltage to the one below.', () => many(6, (i) => disc(0.56, -1.14 + i * 0.4, -1.03 + i * 0.4)), { count: 6 }),
      p('Rods', 'glass', 'Keep the pile from falling over. Glass does not conduct.', () => around(3, () => rod([0.68, -1.41, 0], [0.68, 1.18, 0], 0.05)), { count: 3 }),
      p('Top plate', 'wood', 'Presses the stack together.', () => disc(0.85, 1.2, 1.32)),
    ],
  },
  {
    slug: 'bunsen-burner', title: 'Bunsen burner', category: chem, article: 'Bunsen burner', tint: 'sky', axis: 'y', view: [28, 14],
    summary: 'Turn the collar to let in air, and the soft yellow flame turns hot and blue.',
    what: 'A gas burner for the laboratory, named after Robert Bunsen. It makes one open flame for heating and sterilising.',
    parts: [
      p('Base', 'black', 'Heavy, so the burner does not tip over.', () => lathe([[0, -1.7], [0.75, -1.7], [0.75, -1.6], [0.2, -1.42], [0, -1.42]])),
      p('Gas inlet', 'brass', 'A rubber hose from the gas tap pushes on here.', () => group(disc(0.17, -1.4, -1.0), lying(lathe([[0.0, 0.19], [0.07, 0.19], [0.06, 0.6], [0.09, 0.62], [0.06, 0.72], [0.09, 0.74], [0.05, 0.84], [0, 0.84]])).translateY(-1.2))),
      p('Jet', 'steel', 'A tiny hole. The gas comes out fast and drags air in with it.', () => lathe([[0, -0.98], [0.08, -0.98], [0.02, -0.76], [0, -0.76]])),
      p('Collar', 'golden', 'Turns to open or close the air holes.', () => group(pipe(0.21, 0.165, -0.94, -0.84), pipe(0.21, 0.165, -0.62, -0.5), around(4, () => turn(at(block(0.03, 0.22, 0.1, 0.005), 0.188, -0.73, 0), 0)))),
      p('Barrel', 'steel', 'Air and gas mix on the way up.', () => pipe(0.15, 0.1, -0.98, 0.7)),
      p('Flame', 'sky', 'Hottest just above the inner cone.', () => group(lathe(soft([[0, 0.98], [0.1, 0.74], [0.17, 1.0], [0.1, 1.5], [0, 1.95]], 24)), lathe([[0, 0.73], [0.08, 0.73], [0, 0.95]], 'blue'))),
    ],
  },
  {
    slug: 'erlenmeyer-flask', title: 'Erlenmeyer flask', category: chem, article: 'Erlenmeyer flask', tint: 'mint', axis: 'y', view: [28, 16],
    summary: 'The slanted sides let you swirl it hard without spilling any.',
    what: 'A flask with a flat bottom, a conical body and a cylindrical neck, named after the chemist Emil Erlenmeyer.',
    parts: [
      p('Stirring bar', 'white', 'A magnet in plastic. A second magnet, turning below, spins it.', () => at(lying(lathe(soft([[0, -0.24], [0.07, -0.2], [0.075, 0], [0.07, 0.2], [0, 0.24]], 20))), 0, -1.12, 0)),
      p('Liquid', 'leaf', 'Wide at the bottom, so it can be swirled safely.', () => lathe([[0, -1.02], [0.98, -1.02], [0.72, -0.4], [0, -0.4]], undefined, OPEN)),
      p('Flask', 'glass', 'Glass that can stand heat. The narrow neck keeps vapour in.', () => lathe([[0, -1.3], [1.05, -1.3], [1.12, -1.18], [0.32, 0.75], [0.32, 1.25], [0.4, 1.32], [0.32, 1.32], [0.27, 1.26], [0.27, 0.73], [1.03, -1.16], [1.0, -1.23], [0, -1.23]], undefined, OPEN)),
      p('Stopper', 'rubber', 'Closes the neck. The taper makes it tight.', () => disc(0.2, 1.1, 1.65, undefined, 0.33).translateY(0.26)),
    ],
  },
  {
    slug: 'atom', title: 'Atom', category, article: 'Bohr model', tint: 'cobalt', axis: 'y', view: [30, 26],
    summary: 'The famous drawing of an atom. It is out of date, and still a good place to start.',
    what: 'The Bohr model, an early picture of the atom developed by Niels Bohr: electrons circle a small, dense nucleus.',
    parts: [
      p('Protons', 'red', 'Carry the positive charge. Their number says which element it is.', () => many(6, (i) => { const [x, y, z] = spread(12, 0.26)[i * 2]; return at(ball(0.13), x, y, z); }), { count: 6 }),
      p('Neutrons', 'grey', 'About as heavy as protons, but with no charge.', () => many(6, (i) => { const [x, y, z] = spread(12, 0.26)[i * 2 + 1]; return at(ball(0.13), x, y, z); }), { count: 6 }),
      p('Inner shell', 'sky', 'Room for two electrons, close to the nucleus.', () => group(ring(0.85, 0.012), ...[0, 1].map((i) => at(ball(0.09, 'blue'), 0.85 * Math.cos(0.4 + i * Math.PI), 0, 0.85 * Math.sin(0.4 + i * Math.PI))))),
      p('Outer shell', 'yellow', 'Four electrons here make this carbon. They do the bonding.', () => group(ring(1.5, 0.012), ...[0, 1, 2, 3].map((i) => at(ball(0.09, 'blue'), 1.5 * Math.cos(1 + (i * TAU) / 4), 0, 1.5 * Math.sin(1 + (i * TAU) / 4))))),
    ],
  },
  {
    slug: 'water-molecule', title: 'Water molecule', category: chem, article: 'Water', tint: 'sky', axis: 'x', view: [20, 12],
    summary: 'Two hydrogens, one oxygen, and a bend in the middle that makes life possible.',
    what: 'Water is an inorganic compound with the chemical formula H2O: each oxygen atom is joined to two hydrogen atoms.',
    parts: [
      p('Left hydrogen', 'white', 'The lightest atom there is.', () => at(ball(0.42), -1.2, -0.92, 0)),
      p('Left bond', 'grey', 'A pair of electrons shared by the two atoms.', () => rod([-0.88, -0.67, 0], [-0.58, -0.44, 0], 0.12)),
      p('Oxygen', 'red', 'Pulls the shared electrons towards itself, so this side is slightly negative.', () => ball(0.72)),
      p('Right bond', 'grey', 'The two bonds meet at an angle and not in a straight line.', () => rod([0.58, -0.44, 0], [0.88, -0.67, 0], 0.12)),
      p('Right hydrogen', 'white', 'Slightly positive. It is drawn to the oxygen of the next molecule.', () => at(ball(0.42), 1.2, -0.92, 0)),
    ],
  },
  {
    slug: 'salt-crystal', title: 'Salt crystal', category: chem, article: 'Sodium chloride', tint: 'pink', axis: 'y', view: [32, 22],
    summary: 'A grain of salt is a cube because its atoms are stacked in one.',
    what: 'Sodium chloride: one sodium ion for every chloride ion, set in a repeating cubic pattern. Its mineral is called halite.',
    parts: [0, 1, 2, 3].map((k) =>
      p(['First layer', 'Second layer', 'Third layer', 'Fourth layer'][k], 'leaf', ['The large ions are chloride, which has gained an electron.', 'The small ions are sodium, which has given one away.', 'Each ion touches six of the other kind.', 'The same pattern goes on through the whole grain.'][k], () => {
        const cells = Array.from({ length: 16 }, (_, i) => [i % 4, Math.floor(i / 4)]);
        const pick = (odd: number) => cells.filter(([x, z]) => (x + z + k) % 2 === odd);
        const place = (list: number[][], r: number) => many(list.length, (i) => at(ball(r), (list[i][0] - 1.5) * 0.62, (k - 1.5) * 0.62, (list[i][1] - 1.5) * 0.62));
        return group(place(pick(0), 0.36 * 1.05), many(8, (i) => at(ball(0.225), (pick(1)[i][0] - 1.5) * 0.62, (k - 1.5) * 0.62, (pick(1)[i][1] - 1.5) * 0.62), 'orange'));
      }),
    ),
  },
  {
    slug: 'diamond-structure', title: 'Diamond', category: chem, article: 'Diamond cubic', tint: 'sky', axis: 'y', view: [24, 14],
    summary: 'Every atom holds four others, all around it. It is very hard, but it can still be split along flat planes.',
    what: 'The repeating pattern that carbon atoms take in a diamond. Silicon and germanium use the same one.',
    parts: (() => {
      const all: [number, number, number][] = [];
      for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) for (let k = 0; k <= 4; k++) {
        const even = i % 2 === 0 && j % 2 === 0 && k % 2 === 0 && (i + j + k) % 4 === 0;
        const odd = i % 2 === 1 && j % 2 === 1 && k % 2 === 1 && (i + j + k) % 4 === 3;
        if (even || odd) all.push([(i - 2) * 0.55, (j - 2) * 0.55, (k - 2) * 0.55]);
      }
      const level = (lo: number, hi: number) => all.filter((a) => a[1] > lo && a[1] < hi);
      const atoms = (list: [number, number, number][]) => many(list.length, (i) => at(ball(0.17), ...list[i]));
      return [
        p('Bottom atoms', 'black', 'All of them are carbon.', () => atoms(level(-2, -0.8))),
        p('Lower atoms', 'grey', 'Each one is held by four neighbours.', () => atoms(level(-0.8, -0.2))),
        p('Middle atoms', 'black', 'The pattern repeats from here.', () => atoms(level(-0.2, 0.2))),
        p('Upper atoms', 'grey', 'The same distance from every neighbour.', () => atoms(level(0.2, 0.8))),
        p('Top atoms', 'black', 'The next cell would start here.', () => atoms(level(0.8, 2))),
        p('Bonds', 'sky', 'Short, strong and all alike.', () => bonds(all, 0.98, 0.045), { to: [2.6, 0, 0] }),
      ];
    })(),
  },
  {
    slug: 'buckyball', title: 'Buckyball', category: chem, article: 'Buckminsterfullerene', tint: 'leaf', axis: 'x', view: [24, 14],
    summary: 'Sixty carbon atoms in the shape of a football, with nothing inside.',
    what: 'Buckminsterfullerene, or C60: a cage of carbon made of twenty hexagons and twelve pentagons.',
    parts: [
      p('Left atoms', 'black', 'Each atom is bonded to three neighbours.', () => { const l = bucky.filter((a) => a[0] < -0.01); return many(l.length, (i) => at(ball(0.125), ...l[i])); }),
      p('Bonds', 'golden', 'They trace the same pattern as the seams of a football.', () => bonds(bucky, 0.6, 0.04)),
      p('Right atoms', 'black', 'The other half. All sixty places are the same.', () => { const l = bucky.filter((a) => a[0] >= -0.01); return many(l.length, (i) => at(ball(0.125), ...l[i])); }),
    ],
  },
  {
    slug: 'graphite', title: 'Graphite', category: chem, article: 'Graphite', tint: 'cream', axis: 'y', view: [30, 24],
    summary: 'The same atoms as diamond, in sheets that slide apart. That is why a pencil writes.',
    what: 'A crystal form of carbon made of many stacked layers of graphene. It is the most stable form of carbon.',
    parts: ['Bottom sheet', 'Second sheet', 'Third sheet', 'Top sheet'].map((name, k) =>
      p(name, k % 2 ? 'grey' : 'black', ['Strong bonds hold each sheet together.', 'Only a weak pull holds one sheet to the next.', 'Every other sheet lines up the same way.', 'One sheet by itself is called graphene.'][k], () => {
        const a = honeycomb((k - 1.5) * 0.62, k % 2 ? 0.39 : 0);
        return group(many(a.length, (i) => at(ball(0.1), ...a[i])), bonds(a, 0.5, 0.035));
      }, { to: [0, (k - 1.5) * 0.55, 0] }),
    ),
  },
  {
    slug: 'condenser', title: 'Liebig condenser', category: chem, article: 'Condenser (laboratory)', tint: 'sky', axis: 'y', view: [24, 10],
    summary: 'Hot vapour goes in at the top and liquid drips out at the bottom.',
    what: 'Laboratory glassware that turns vapour into liquid by cooling it, used in distillation.',
    parts: [
      p('Drip tip', 'glass', 'The liquid leaves here, a drop at a time.', () => lathe([[0.06, -2.1], [0.09, -2.1], [0.2, -1.6], [0.2, -1.42], [0.15, -1.42], [0.15, -1.6]])),
      p('Inner tube', 'glass', 'The vapour runs down it, touching cold glass all the way.', () => pipe(0.14, 0.1, -1.4, 1.38)),
      p('Cooling water', 'water', 'Flows round the tube and carries the heat away.', () => pipe(0.37, 0.16, -1.1, 1.1, undefined, OPEN)),
      p('Water jacket', 'glass', 'Water enters at the bottom and leaves at the top, so it is always full.', () => group(pipe(0.44, 0.39, -1.15, 1.15, undefined, OPEN), pipe(0.44, 0.16, -1.22, -1.16), pipe(0.44, 0.16, 1.16, 1.22), rod([-0.44, -0.9, 0], [-0.85, -0.9, 0], 0.07), rod([-0.44, 0.9, 0], [-0.85, 0.9, 0], 0.07))),
      p('Joint', 'glass', 'A ground cone that fits the flask.', () => lathe([[0.15, 1.42], [0.2, 1.42], [0.3, 1.95], [0.25, 1.95]])),
    ],
  },
  {
    slug: 'daniell-cell', title: 'Daniell cell', category: chem, article: 'Daniell cell', tint: 'cobalt', axis: 'y', view: [28, 20],
    summary: 'Two metals in two liquids, kept apart by a clay pot that lets the charge through.',
    what: 'An electrochemical cell invented in 1836 by John Frederic Daniell: copper and zinc, each in its own solution.',
    parts: [
      p('Copper pot', 'copper', 'The positive side. New copper builds up on it as the cell runs.', () => lathe([[0, -1.2], [1.1, -1.2], [1.1, 0.9], [1.03, 0.9], [1.03, -1.12], [0, -1.12]], undefined, OPEN)),
      p('Copper sulfate', 'blue', 'A blue solution. It gives up its copper to the pot.', () => pipe(1.0, 0.63, -1.1, 0.55, undefined, OPEN)),
      p('Clay pot', 'brick', 'Unglazed, so ions can pass and the liquids do not mix.', () => lathe([[0, -1.1], [0.6, -1.1], [0.6, 1.0], [0.52, 1.0], [0.52, -1.02], [0, -1.02]], undefined, OPEN)),
      p('Acid', 'water', 'Fills the inner pot, around the zinc.', () => pipe(0.5, 0.21, -1.0, 0.65, undefined, OPEN)),
      p('Zinc rod', 'aluminium', 'The negative side. It dissolves slowly and gives up electrons.', () => group(disc(0.18, -0.95, 1.4), disc(0.07, 1.4, 1.6, 'brass'))),
    ],
  },
  {
    slug: 'mortar-and-pestle', title: 'Mortar and pestle', category: chem, article: 'Mortar and pestle', tint: 'cream', axis: 'y', view: [28, 22],
    summary: 'A bowl and a club. Kitchens, laboratories and pharmacies still use the pair.',
    what: 'Two simple tools for crushing and grinding things into a fine paste or powder.',
    parts: [
      p('Mortar', 'stone', 'The bowl. Its inside is rough, or at least hard, so nothing slides away.', () => lathe([[0, -1.1], [0.6, -1.1], [0.6, -0.95], [0.95, -0.4], [1.1, 0.35], [0.98, 0.35], [0.8, -0.3], [0.45, -0.72], [0, -0.82]], undefined, OPEN)),
      p('Powder', 'orange', 'Ground finer with every turn.', () => lathe([[0, -0.8], [0.42, -0.7], [0.62, -0.48], [0.25, -0.5], [0, -0.53]])),
      p('Pestle', 'white', 'The heavy end crushes. Turning it grinds.', () => at(turn(lathe(soft([[0, -0.1], [0.24, -0.04], [0.28, 0.14], [0.14, 0.42], [0.1, 1.2], [0.15, 1.65], [0, 1.76]], 40)), 0, 0, -0.32), 0, -0.36, 0)),
    ],
  },
  {
    slug: 'separatory-funnel', title: 'Separatory funnel', category: chem, article: 'Separatory funnel', tint: 'sun', axis: 'y', view: [28, 12],
    summary: 'Shake two liquids that will not mix, wait, then let the lower one out.',
    what: 'Laboratory glassware that separates two liquids which do not mix and have different densities.',
    parts: [
      p('Stem', 'glass', 'Leads the liquid into a flask below.', () => lathe([[0.05, -2.1], [0.09, -1.98], [0.09, -1.42], [0.05, -1.42]])),
      p('Stopcock', 'red', 'Turn it to let the lower layer run, and close it at the boundary.', () => group(rod([-0.24, -1.29, 0], [0.24, -1.29, 0], 0.1), box(0.05, 0.4, 0.14, 0.28, -1.29, 0))),
      p('Heavy layer', 'sky', 'The denser liquid settles at the bottom.', () => lathe([[0, -1.1], [0.07, -1.1], [0.52, -0.2], [0, -0.2]], undefined, OPEN)),
      p('Light layer', 'yellow', 'The lighter liquid floats on top.', () => lathe([[0, -0.18], [0.53, -0.18], [0.72, 0.4], [0, 0.4]], undefined, OPEN)),
      p('Funnel', 'glass', 'A cone, so the last of the layer narrows to a thread.', () => lathe([[0.08, -1.15], [0.13, -1.15], [0.8, 0.35], [0.74, 0.78], [0.45, 1.05], [0.22, 1.15], [0.22, 1.42], [0.17, 1.42], [0.17, 1.12], [0.42, 1.0], [0.69, 0.75], [0.75, 0.36]], undefined, OPEN)),
      p('Stopper', 'white', 'Holds it in while you shake.', () => lathe([[0, 1.46], [0.3, 1.46], [0.3, 1.56], [0.18, 1.7], [0, 1.72]])),
    ],
  },
] satisfies Thing[];
