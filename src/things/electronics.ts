import {
  around, at, ball, board, box, circle, coil, disc, facing, gear, group, holed, lathe, lying, OPEN,type Point, part as p, 
  panel, pipe, plate, poly, ring, rod, soft, type Thing, tub, turn, wire,
} from './kit';

const category = 'Electronics and Computing';
const H = Math.PI / 2;
/** A small circuit board seen from above, with chips scattered on it. */
const circuit = (w: number, d: number, y: number, chips: [number, number, number, number][]) =>
  group(box(w, 0.05, d, 0, y, 0, 'green', 0.015), ...chips.map(([x, z, cw, cd]) => box(cw, 0.07, cd, x, y + 0.06, z, 'black', 0.01)), ...chips.map(([x, z, cw]) => box(cw * 0.5, 0.02, 0.05, x, y + 0.1, z, 'grey', 0.005)));
/** A loudspeaker cone facing up, its rim at the given height. */
const cone = (r: number, y: number, depth: number) =>
  lathe([[0, y - depth], [r * 0.3, y - depth], [r, y], [r, y - 0.04], [r * 0.33, y - depth - 0.05], [0, y - depth - 0.05]]);
/** An outline drawn from its right half, from the top middle round to the bottom middle. */
const mirrored = (half: Point[]) => {
  const line = soft(half, 40);
  return poly([...line, ...line.slice(1, -1).reverse().map(([x, y]): Point => [-x, y])]);
};

export default [
  {
    slug: 'aa-battery', title: 'AA battery', category, article: 'AA battery', tint: 'sun', axis: 'z', view: [30, 38],
    summary: 'Two powders kept apart in a can. The wire outside is the only way round.',
    what: 'A standard size of cylindrical dry battery, holding a single electrochemical cell. Some are used once and some can be recharged.',
    parts: [
      p('Negative cap', 'steel', 'The flat end, where electrons leave.', () => lying(group(disc(0.5, -1.62, -1.54), disc(0.3, -1.66, -1.6)))),
      p('Label', 'orange', 'Printed plastic that insulates the can and marks the ends.', () => lying(group(pipe(0.55, 0.52, -1.5, 0.75, 'black', OPEN), pipe(0.55, 0.52, 0.75, 1.45, 'orange', OPEN)))),
      p('Can', 'steel', 'Holds the cell together and carries the current to the positive end.', () => lying(group(pipe(0.515, 0.47, -1.52, 1.5, undefined, OPEN), disc(0.5, 1.46, 1.52), disc(0.18, 1.52, 1.68)))),
      p('Cathode', 'grey', 'The material that takes electrons in.', () => lying(pipe(0.46, 0.3, -1.4, 1.42, undefined, OPEN))),
      p('Separator', 'white', 'Lets the charged particles through, but not the electrons.', () => lying(pipe(0.29, 0.26, -1.4, 1.42, undefined, OPEN))),
      p('Anode', 'sky', 'The material that gives electrons away.', () => lying(disc(0.25, -1.4, 1.36))),
      p('Collector', 'golden', 'A metal pin that gathers the electrons.', () => lying(group(disc(0.05, -1.5, 0.9), disc(0.12, -1.55, -1.48)))),
    ],
  },
  {
    slug: 'button-cell', title: 'Button cell', category, article: 'Button cell', tint: 'lilac', axis: 'y', view: [30, 26],
    summary: 'A whole battery squeezed flat enough to live in a watch.',
    what: 'A small battery made of one electrochemical cell, shaped like a squat cylinder and so rather like a button.',
    parts: [
      p('Can', 'steel', 'The larger metal cup. It is the positive terminal.', () => lathe([[0, 0], [1.2, 0], [1.26, 0.07], [1.26, 0.5], [1.2, 0.5], [1.2, 0.08], [0, 0.08]])),
      p('Cathode', 'black', 'The pellet that takes electrons in.', () => disc(1.12, 0.09, 0.24)),
      p('Separator', 'white', 'Keeps the two sides from touching.', () => disc(1.14, 0.25, 0.28)),
      p('Anode', 'grey', 'The side that gives electrons away.', () => disc(1.0, 0.29, 0.46)),
      p('Gasket', 'blue', 'Seals the cell, and keeps the two metal halves apart.', () => pipe(1.19, 1.08, 0.24, 0.53)),
      p('Cap', 'steel', 'The smaller metal lid. It is the negative terminal.', () => lathe([[0, 0.55], [0.95, 0.55], [1.07, 0.5], [1.07, 0.4], [1.02, 0.4], [1.0, 0.49], [0, 0.5]])),
    ],
  },
  {
    slug: 'led', title: 'LED', category, article: 'Light-emitting diode', tint: 'cobalt', axis: 'y', view: [26, 14],
    summary: 'A speck of crystal that turns current straight into light.',
    what: 'A component that uses a semiconductor to give off light when current flows through it.',
    parts: [
      p('Legs', 'steel', 'Bring the current in and out. The longer one marks the positive side.', () => group(box(0.1, 2.3, 0.1, -0.24, -1.15, 0, undefined, 0.01), box(0.1, 1.9, 0.1, 0.24, -0.95, 0, undefined, 0.01)), { count: 2 }),
      p('Lead frame', 'aluminium', 'Two metal blades inside the plastic. One has a small bright cup.', () => group(board(poly([[-0.33, 0], [-0.1, 0], [-0.1, 0.55], [-0.33, 0.35]]), -0.05, 0.05), board(poly([[0.02, 0], [0.33, 0], [0.33, 0.6], [-0.03, 0.6], [-0.03, 0.4]]), -0.05, 0.05), at(lathe([[0, 0], [0.1, 0], [0.2, 0.14], [0.17, 0.14], [0.09, 0.03], [0, 0.03]]), 0.14, 0.58, 0))),
      p('Chip', 'yellow', 'The semiconductor. All the light starts here.', () => box(0.14, 0.09, 0.14, 0.14, 0.67, 0, undefined, 0.01)),
      p('Bond wire', 'golden', 'Finer than a hair, it carries current to the top of the chip.', () => wire([[0.14, 0.72, 0], [0.05, 0.9, 0], [-0.12, 0.85, 0], [-0.2, 0.46, 0]], 0.014)),
      p('Lens', 'plastic-clear', 'Clear plastic that protects the chip and points the light forwards.', () => lathe([[0, -0.12], [0.66, -0.12], [0.66, 0.08], [0.56, 0.08], [0.56, 0.9], ...soft([[0.56, 0.9], [0.5, 1.2], [0.3, 1.42], [0, 1.5]], 14)])),
    ],
  },
  {
    slug: 'smartphone', title: 'Smartphone', category, article: 'Smartphone', tint: 'mint', axis: 'z', view: [-54, 18],
    summary: 'Mostly battery and glass, with a computer tucked along one edge.',
    what: 'A handheld computer that also makes calls. It usually has a touchscreen, through which you reach its applications and services.',
    parts: [
      p('Back cover', 'pink', 'Closes the phone and lets radio waves through.', () => group(board(panel(1.6, 3.2, 0.26), -0.2, -0.14, undefined, 0.02), board(panel(0.62, 0.95, 0.2, -0.36, 0.98), -0.26, -0.18))),
      p('Cameras', 'black', 'Small lenses in front of light sensors.', () => group(...[0.22, -0.22].map((y) => at(facing(group(pipe(0.17, 0.12, -0.14, 0.02, 'steel'), disc(0.12, -0.12, -0.02))), -0.36, 0.98 + y, -0.12))), { count: 2 }),
      p('Battery', 'black', 'The largest part. It fills whatever room is left.', () => group(board(panel(1.0, 1.85, 0.06, -0.16, -0.5), -0.12, -0.02), box(0.5, 0.5, 0.01, -0.16, -0.5, -0.01, 'yellow', 0.004))),
      p('Main board', 'green', 'The processor, memory and radios, all on one narrow board.', () => group(board(poly([[-0.05, 1.45], [0.68, 1.45], [0.68, -1.3], [0.42, -1.3], [0.42, 0.52], [-0.05, 0.52]]), -0.12, -0.07), box(0.42, 0.42, 0.06, 0.32, 0.95, -0.05, 'black', 0.01), box(0.18, 0.3, 0.05, 0.55, 0.3, -0.05, 'grey', 0.01), box(0.16, 0.22, 0.05, 0.55, -0.4, -0.05, 'black', 0.01))),
      p('Frame', 'aluminium', 'A stiff ring that everything is fixed to.', () => group(board(holed(panel(1.62, 3.22, 0.27), panel(1.5, 3.1, 0.22)), -0.14, 0.12), box(0.04, 0.4, 0.08, 0.83, 0.5, 0))),
      p('Display', 'black', 'Millions of tiny lights that make up the picture.', () => group(board(panel(1.48, 3.06, 0.21), 0.02, 0.07), ...Array.from({ length: 12 }, (_, i) => board(panel(0.27, 0.27, 0.07, -0.48 + (i % 3) * 0.48, 0.9 - Math.floor(i / 3) * 0.5), 0.07, 0.085, (['orange', 'sky', 'yellow', 'pink', 'leaf'] as const)[i % 5])))),
      p('Cover glass', 'glass', 'Hard glass that takes the scratches. It also senses your finger.', () => board(panel(1.58, 3.18, 0.25), 0.1, 0.15)),
    ],
  },
  {
    slug: 'laptop', title: 'Laptop', category, article: 'Laptop', tint: 'orange', axis: 'y', view: [28, 28],
    summary: 'A desk full of equipment, folded into the shape of a book.',
    what: 'A portable personal computer, usually with a screen inside the upper lid and a keyboard and pointing device inside the lower one.',
    parts: [
      p('Bottom cover', 'grey', 'Closes the case and lets warm air out.', () => group(box(3.2, 0.06, 2.1, 0, 0, 0, undefined, 0.03), ...[-1.3, 1.3].flatMap((x) => [-0.85, 0.85].map((z) => at(disc(0.08, -0.07, -0.02, 'rubber'), x, 0, z))))),
      p('Battery', 'black', 'Flat cells across the front, under your wrists.', () => group(...[-1, 0, 1].map((x) => box(0.9, 0.08, 0.75, x * 0.95, 0.08, 0.6, undefined, 0.03)))),
      p('Main board', 'green', 'Carries the processor, the memory and the connectors.', () => at(circuit(2.0, 0.95, 0.07, [[-0.2, 0, 0.4, 0.4], [0.5, 0.15, 0.5, 0.2], [0.5, -0.2, 0.5, 0.2], [-0.75, 0.2, 0.25, 0.25]]), 0.4, 0, -0.42)),
      p('Fan', 'rubber', 'Pulls cool air through the case.', () => at(group(pipe(0.38, 0.35, 0.05, 0.16), disc(0.1, 0.05, 0.16), around(13, () => turn(box(0.24, 0.09, 0.02, 0.22, 0.1, 0, undefined, 0.005), 0, 0.3, 0))), -1.1, 0, -0.42)),
      p('Keyboard deck', 'grey', 'The upper half of the base. It holds the keys and the touchpad.', () => group(box(3.2, 0.06, 2.1, 0, 0.21, 0, undefined, 0.03), box(1.05, 0.02, 0.62, 0, 0.245, 0.62, 'white', 0.01))),
      p('Keys', 'black', 'Each one closes a tiny switch.', () => group(...Array.from({ length: 48 }, (_, i) => box(0.2, 0.05, 0.2, -1.32 + (i % 12) * 0.24, 0.265, -0.72 + Math.floor(i / 12) * 0.24, undefined, 0.02)), box(1.3, 0.05, 0.16, 0, 0.265, 0.22, undefined, 0.02))),
      p('Screen', 'screen', 'A flat panel that lights up the picture.', () => at(turn(group(box(3.2, 2.1, 0.07, 0, 1.05, -0.03, 'grey', 0.03), box(3.02, 1.9, 0.02, 0, 1.07, 0.02, 'black', 0.008), board(circle(0.5, -0.5, 1.05), 0.03, 0.04, 'orange'), board(poly([[0.1, 0.5], [1.1, 0.5], [0.6, 1.5]]), 0.03, 0.045, 'sky')), -0.28, 0, 0), 0, 0.25, -1.05)),
    ],
  },
  {
    slug: 'mouse', title: 'Computer mouse', category, article: 'Computer mouse', tint: 'tomato', axis: 'y', view: [32, 28],
    summary: 'A small camera that watches the desk go by.',
    what: 'A hand-held pointing device that senses its movement over a surface and passes it on to the pointer on a display.',
    parts: [
      p('Base', 'black', 'Slides on the desk. A window in it lets the sensor look down.', () => group(plate(holed(panel(1.5, 2.5, 0.7), circle(0.14, 0, 0.1)), 0, 0.1, undefined, 0.03), ...[-1, 1].map((z) => box(0.6, 0.02, 0.16, 0, -0.01, 0.95 * z, 'white', 0.008)))),
      p('Lens', 'glass', 'Focuses the lit patch of desk on the sensor.', () => group(box(0.4, 0.06, 0.4, 0, 0.14, -0.1, undefined, 0.02), at(ball(0.13, undefined, 1, 0.7, 1), 0, 0.17, -0.1))),
      p('Circuit board', 'green', 'Compares picture after picture and works out which way you moved.', () => group(circuit(1.05, 1.7, 0.26, [[0, 0.2, 0.36, 0.36], [0.3, 0.6, 0.2, 0.16]]), ...[-1, 1].map((x) => box(0.2, 0.16, 0.28, 0.36 * x, 0.36, -0.62, 'white', 0.02)))),
      p('Scroll wheel', 'rubber', 'Counts its own turns to move the page.', () => at(turn(group(disc(0.24, -0.09, 0.09), around(16, () => box(0.03, 0.19, 0.05, 0.24, 0, 0, 'grey', 0.01)), disc(0.05, -0.2, 0.2, 'grey')), 0, 0, H), 0, 0.62, -0.62)),
      p('Shell', 'white', 'Fits the palm.', () => { const m = ball(1, undefined, 0.75, 0.72, 1.25); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) if (v.getY(i) < 0) v.setY(i, 0); m.geometry.computeVertexNormals(); return at(turn(group(m, box(0.02, 0.03, 0.9, 0, 0.6, -0.72, 'grey', 0.005)), 0, 0, 0), 0, 0.1, 0); }),
    ],
  },
  {
    slug: 'hard-disk', title: 'Hard disk', category, article: 'Hard disk drive', tint: 'sky', axis: 'y', view: [34, 32],
    summary: 'A record player for data, with the needle floating above the record.',
    what: 'A device that stores data magnetically on rigid platters that spin fast, while a moving arm reads and writes their surfaces.',
    parts: [
      p('Circuit board', 'green', 'Talks to the computer and steers the arm.', () => circuit(1.9, 2.6, -0.14, [])),
      p('Case', 'aluminium', 'A stiff tray that keeps the dust out.', () => tub(2.2, 3.1, 0.55, 0.09, 0.12)),
      p('Motor', 'copper', 'Spins the platters at a steady speed.', () => at(group(disc(0.36, 0.1, 0.22), disc(0.2, 0.2, 0.52, 'steel')), 0, 0, -0.5)),
      p('Platters', 'steel', 'Rigid discs with a thin magnetic coating. The data is here.', () => at(group(pipe(0.92, 0.21, 0.27, 0.31), pipe(0.92, 0.21, 0.41, 0.45)), 0, 0, -0.5), { count: 2 }),
      p('Magnet', 'black', 'Pushes the back of the arm to and fro.', () => at(plate(poly([[-0.35, -0.3], [0.45, -0.38], [0.45, 0.32], [0.05, 0.42], [-0.35, 0.25]]), 0.12, 0.24), -0.45, 0, 1.0)),
      p('Arm', 'aluminium', 'Swings the heads across the discs.', () => group(at(disc(0.17, 0.14, 0.55), 0.55, 0, 0.78), plate(poly([[0.45, -0.9], [0.68, -0.72], [0.32, 0.38], [0.25, 0.38]]), 0.46, 0.5), plate(poly([[0.4, -0.7], [0.55, -0.62], [-0.2, -1.2], [-0.35, -0.9]]), 0.3, 0.36, 'copper'), box(0.1, 0.05, 0.12, 0.28, 0.49, -0.4, 'black', 0.01))),
      p('Lid', 'steel', 'Seals the clean air in.', () => group(box(2.2, 0.06, 3.1, 0, 0.6, 0, undefined, 0.02), box(1.5, 0.02, 1.1, 0, 0.64, 0.6, 'white', 0.008), box(1.2, 0.02, 0.2, 0, 0.65, 0.3, 'blue', 0.008))),
    ],
  },
  {
    slug: 'cassette', title: 'Cassette', category, article: 'Cassette tape', tint: 'pink', axis: 'z', view: [-54, 18],
    summary: 'Two reels and a ribbon of magnetic tape, sealed in a shell you can flip.',
    what: 'A format for recording and playing sound on magnetic tape. It was invented by Lou Ottens and his team at the Dutch company Philips.',
    parts: [
      p('Back shell', 'black', 'Half of the case, with pegs that guide the tape.', () => board(holed(panel(3.2, 2.0, 0.1), circle(0.22, -0.68, 0.12), circle(0.22, 0.68, 0.12)), -0.2, -0.12)),
      p('Slip sheet', 'white', 'A slippery layer that lets the tape wind quietly.', () => board(holed(panel(3.0, 1.75, 0.08), circle(0.24, -0.68, 0.12), circle(0.24, 0.68, 0.12)), -0.11, -0.09)),
      p('Tape', 'soil', 'A thin plastic ribbon with a magnetic coating. The sound is stored along it.', () => group(...[[-0.68, 0.62], [0.68, 0.36]].map(([x, r]) => board(holed(circle(r, x, 0.12), circle(0.26, x, 0.12)), -0.07, 0.07)), wire([[-1.25, 0.12, 0], [-1.35, -0.6, 0], [-1.2, -0.85, 0], [0, -0.88, 0], [1.2, -0.85, 0], [1.3, -0.5, 0], [1.02, 0.2, 0]], 0.02))),
      p('Reels', 'white', 'The player turns them by their inner teeth.', () => group(...[-0.68, 0.68].map((x) => at(board(holed(circle(0.26), gear(6, 0.19, -0.06)), -0.09, 0.09), x, 0.12, 0))), { count: 2 }),
      p('Pressure pad', 'orange', 'A soft pad that presses the tape against the head.', () => group(box(0.3, 0.12, 0.12, 0, -0.77, 0), box(0.8, 0.03, 0.1, 0, -0.69, 0, 'golden', 0.01))),
      p('Front shell', 'black', 'The other half, with a label to write on.', () => group(board(holed(panel(3.2, 2.0, 0.1), circle(0.22, -0.68, 0.12), circle(0.22, 0.68, 0.12), panel(0.5, 0.34, 0.04, 0, 0.12)), 0.12, 0.2), board(holed(panel(2.8, 1.25, 0.08, 0, 0.22), panel(2.1, 0.56, 0.28, 0, 0.12)), 0.2, 0.215, 'orange'), box(2.4, 0.16, 0.02, 0, 0.67, 0.22, 'cream', 0.005), board(poly([[-1.05, -1], [1.05, -1], [0.95, -0.55], [-0.95, -0.55]]), 0.2, 0.26))),
    ],
  },
  {
    slug: 'floppy-disk', title: 'Floppy disk', category, article: 'Floppy disk', tint: 'cobalt', axis: 'z', view: [-54, 18],
    summary: 'The disc really is floppy. The square around it is only a coat.',
    what: 'A disk store made from a thin, flexible magnetic disk in a square plastic shell, which is lined with fabric to wipe off dust.',
    parts: [
      p('Back shell', 'sky', 'Half of the hard case, with a hole for the drive to turn the disk.', () => board(holed(panel(2.7, 2.8, 0.08), circle(0.42)), -0.14, -0.08)),
      p('Lower liner', 'white', 'Soft fabric that sweeps dust off the disk.', () => board(holed(circle(1.22), circle(0.45)), -0.06, -0.04)),
      p('Hub', 'steel', 'The metal centre that the drive grips.', () => board(holed(circle(0.4), panel(0.14, 0.14, 0.01), panel(0.12, 0.24, 0.01, 0.2, -0.16)), -0.1, -0.05)),
      p('Disk', 'soil', 'Thin plastic with a magnetic coating. The files are here.', () => board(holed(circle(1.24), circle(0.3)), -0.015, 0.015)),
      p('Upper liner', 'white', 'Cleans the other side.', () => board(holed(circle(1.22), circle(0.45)), 0.04, 0.06)),
      p('Front shell', 'sky', 'The other half of the case, with room for a label.', () => group(board(panel(2.7, 2.8, 0.08), 0.08, 0.14), board(panel(2.1, 1.2, 0.06, 0, -0.72), 0.14, 0.155, 'white'), ...[0, 1, 2].map((i) => box(1.7, 0.025, 0.01, 0, -0.45 - i * 0.25, 0.16, 'red', 0.003)))),
      p('Shutter', 'aluminium', 'Slides aside in the drive, and springs back to keep fingers off.', () => group(board(holed(panel(1.4, 0.95, 0.04, 0.15, 0.95), panel(0.34, 0.7, 0.03, 0.5, 0.93)), 0.15, 0.18), box(1.4, 0.03, 0.34, 0.15, 1.42, 0.0, undefined, 0.01))),
    ],
  },
  {
    slug: 'record-player', title: 'Record player', category, article: 'Phonograph', tint: 'leaf', axis: 'y', view: [30, 30],
    summary: 'A needle in a wobbly groove. The wobble is the music.',
    what: 'A device that plays back sound from a groove cut in a spinning record. The shape of the groove follows the shape of the sound.',
    parts: [
      p('Feet', 'rubber', 'Keep footsteps out of the music.', () => group(...[-1.3, 1.3].flatMap((x) => [-0.95, 0.95].map((z) => at(disc(0.17, -0.42, -0.28, undefined, 0.2), x, 0, z)))), { count: 4 }),
      p('Plinth', 'wood', 'A heavy body that does not tremble.', () => box(3.2, 0.36, 2.5, 0, -0.1, 0, undefined, 0.05)),
      p('Motor', 'grey', 'Turns the platter.', () => at(group(disc(0.2, 0.0, 0.14), disc(0.08, 0.14, 0.2, 'golden')), -0.35, 0, 0)),
      p('Platter', 'aluminium', 'A heavy disc whose weight smooths out the speed.', () => at(group(disc(1.08, 0.12, 0.24), disc(0.035, 0.24, 0.42)), -0.35, 0, 0)),
      p('Mat', 'felt', 'Grips the record without scratching it.', () => at(disc(1.02, 0.245, 0.27, 'orange'), -0.35, 0, 0)),
      p('Record', 'black', 'One long spiral groove on each side.', () => at(group(pipe(1.05, 0.04, 0.275, 0.305), ...[0.5, 0.65, 0.8, 0.95].map((r) => ring(r, 0.006, 0.305, 'grey')), pipe(0.36, 0.04, 0.3, 0.315, 'red')), -0.35, 0, 0)),
      p('Tonearm', 'steel', 'Carries the needle across the record, as lightly as it can.', () => group(at(group(disc(0.2, 0.08, 0.3, 'grey'), disc(0.1, 0.3, 0.46)), 1.2, 0, -0.75), wire([[1.2, 0.48, -1.0], [1.2, 0.48, -0.5], [1.1, 0.46, 0.1], [0.62, 0.4, 0.62]], 0.035), at(turn(disc(0.11, -0.12, 0.12, 'black'), H, 0, 0), 1.2, 0.48, -1.0), at(turn(box(0.16, 0.09, 0.3, 0, 0, 0, 'red', 0.02), 0, -0.75, 0), 0.53, 0.38, 0.7))),
    ],
  },
  {
    slug: 'loudspeaker', title: 'Loudspeaker', category, article: 'Loudspeaker', tint: 'sun', axis: 'z', view: [-42, 16],
    summary: 'A coil of wire shaking a paper cone next to a magnet.',
    what: 'One or more drivers in an enclosure. Each driver turns an electrical signal into the matching sound.',
    parts: [
      p('Cabinet', 'wood', 'Stops the sound from the back of the cone cancelling the front.', () => group(board(holed(panel(1.9, 3.0, 0.08), panel(1.7, 2.8, 0.04)), -1.3, 0.3), board(panel(1.8, 2.9, 0.04), -1.3, -1.2))),
      p('Magnet', 'grey', 'A strong, steady field for the coil to push against.', () => group(at(facing(group(pipe(0.52, 0.24, -0.85, -0.6), disc(0.56, -0.92, -0.85, 'steel'), disc(0.19, -0.92, -0.52, 'steel'))), 0, -0.55, 0), at(facing(disc(0.2, -0.3, -0.05)), 0, 0.85, 0))),
      p('Voice coil', 'copper', 'Becomes a magnet when the signal runs through it, and is pushed to and fro.', () => at(facing(group(...Array.from({ length: 6 }, (_, i) => ring(0.215, 0.018, -0.62 + i * 0.036)))), 0, -0.55, 0)),
      p('Basket', 'black', 'A stiff frame that keeps the cone centred.', () => at(facing(group(pipe(0.78, 0.7, 0.18, 0.24), pipe(0.5, 0.25, -0.6, -0.55), around(6, () => rod([0.45, -0.56, 0], [0.72, 0.2, 0], 0.035)))), 0, -0.55, 0)),
      p('Cone', 'white', 'Pushes the air. A big one moves enough air for deep notes.', () => at(facing(group(cone(0.66, 0.24, 0.5), at(ball(0.21, 'grey', 1, 0.5, 1), 0, -0.24, 0), ring(0.68, 0.05, 0.25, 'rubber'))), 0, -0.55, 0)),
      p('Tweeter', 'golden', 'A small dome, light enough for the high notes.', () => at(facing(group(at(ball(0.17, undefined, 1, 0.7, 1), 0, 0.2, 0), ring(0.21, 0.03, 0.22, 'black'))), 0, 0.85, 0)),
      p('Front panel', 'wood-dark', 'Holds the drivers and closes the box.', () => group(board(holed(panel(1.9, 3.0, 0.08), circle(0.72, 0, -0.55), circle(0.26, 0, 0.85)), 0.3, 0.4), at(facing(pipe(0.36, 0.26, 0.38, 0.43, 'black')), 0, 0.85, 0), at(facing(pipe(0.82, 0.72, 0.38, 0.43, 'black')), 0, -0.55, 0))),
    ],
  },
  {
    slug: 'headphones', title: 'Headphones', category, article: 'Headphones', tint: 'lilac', axis: 'x', view: [32, 14],
    summary: 'Two very small loudspeakers, with your head as the listening room.',
    what: 'A pair of small loudspeaker drivers worn over the ears, so that one person can listen in private.',
    parts: [
      p('Left cup', 'orange', 'Shuts out the room and gives the driver a small space to work in.', () => at(lying(lathe([[0, -0.36], [0.5, -0.32], [0.62, -0.1], [0.62, 0.02], [0.55, 0.02], [0.5, -0.16], [0, -0.2]])), -1.15, -0.55, 0)),
      p('Left driver', 'grey', 'A coil, a magnet and a thin skin that moves the air.', () => at(lying(group(disc(0.28, -0.1, 0.0, 'steel'), disc(0.46, 0.0, 0.04), ...[0.14, 0.26, 0.38].map((r) => ring(r, 0.012, 0.045, 'black')))), -1.15, -0.55, 0)),
      p('Left cushion', 'black', 'A soft ring that seals around the ear.', () => at(lying(ring(0.47, 0.15, 0.13, undefined, 0.8)), -1.15, -0.55, 0)),
      p('Headband', 'orange', 'A spring that presses both sides gently against the head.', () => group(wire(Array.from({ length: 13 }, (_, i): [number, number, number] => { const a = (i / 12) * Math.PI; return [1.36 * Math.cos(a), 0.1 + 1.36 * Math.sin(a), 0]; }), 0.075), wire(Array.from({ length: 9 }, (_, i): [number, number, number] => { const a = 0.75 + (i / 8) * (Math.PI - 1.5); return [1.26 * Math.cos(a), 0.08 + 1.28 * Math.sin(a), 0]; }), 0.13, 'black'), ...[-1, 1].map((x) => box(0.1, 0.7, 0.2, 1.38 * x, -0.2, 0, 'aluminium', 0.04))), { to: [0, 0.75, 0] }),
      p('Right cushion', 'black', 'The other seal. Both sides must press equally.', () => at(lying(ring(0.47, 0.15, -0.13, undefined, 0.8)), 1.15, -0.55, 0)),
      p('Right driver', 'grey', 'Plays its own signal, and so gives you left and right.', () => at(lying(group(disc(0.28, 0.0, 0.1, 'steel'), disc(0.46, -0.04, 0.0), ...[0.14, 0.26, 0.38].map((r) => ring(r, 0.012, -0.045, 'black')))), 1.15, -0.55, 0)),
      p('Right cup', 'orange', 'Closes the other side.', () => at(lying(lathe([[0, 0.2], [0.5, 0.16], [0.55, -0.02], [0.62, -0.02], [0.62, 0.1], [0.5, 0.32], [0, 0.36]])), 1.15, -0.55, 0)),
    ],
  },
  {
    slug: 'microphone', title: 'Microphone', category, article: 'Microphone', tint: 'mint', axis: 'x', view: [30, 18],
    summary: 'A loudspeaker run backwards: sound moves the skin, and the skin makes the signal.',
    what: 'A device that turns sound into an electrical signal, used in telephones, hearing aids, recording and broadcasting.',
    parts: [
      p('Connector', 'steel', 'Hands the signal on to the cable.', () => lying(group(pipe(0.22, 0.17, -2.15, -1.75), ...[0, 1, 2].map((i) => rod([0.09 * Math.cos(i * 2.1), -2.1, 0.09 * Math.sin(i * 2.1)], [0.09 * Math.cos(i * 2.1), -1.75, 0.09 * Math.sin(i * 2.1)], 0.022, 'golden'))))),
      p('Handle', 'black', 'Metal that shields the thin signal inside it. It is drawn cut open here.', () => lying(group(pipe(0.27, 0.22, -1.8, -0.2, undefined, OPEN), lathe([[0.22, -0.2], [0.27, -0.2], [0.42, 0.55], [0.36, 0.55]], undefined, OPEN)))),
      p('Transformer', 'red', 'Matches the signal to the long cable.', () => lying(group(box(0.26, 0.5, 0.26, 0, -1.2, 0), box(0.2, 0.62, 0.12, 0, -1.2, 0, 'grey')))),
      p('Magnet', 'grey', 'Gives the coil a field to move through.', () => lying(group(disc(0.17, -0.3, 0.35), pipe(0.3, 0.23, 0.2, 0.55, 'steel')))),
      p('Coil', 'copper', 'Moves in the field, and that makes a current.', () => lying(group(...Array.from({ length: 5 }, (_, i) => ring(0.2, 0.017, 0.42 + i * 0.034))))),
      p('Diaphragm', 'sky', 'A thin skin that moves with the air.', () => lying(lathe([[0, 0.72], [0.12, 0.7], [0.21, 0.6], [0.32, 0.62], [0.32, 0.59], [0.2, 0.57], [0.11, 0.67], [0, 0.69]]))),
      p('Grille', 'aluminium', 'Guards the skin. Foam behind it softens puffs of breath.', () => lying(group(ring(0.43, 0.06, 0.62), ...[0, 1, 2, 3, 4, 5].map((i) => turn(at(turn(ring(0.5, 0.014, 0), H, 0, 0), 0, 1.0, 0), 0, i * 0.524, 0)), ...[-0.3, -0.1, 0.1, 0.3, 0.42].map((y) => ring(Math.sqrt(0.25 - y * y), 0.014, 1.0 + y)), at(ball(0.45, 'black'), 0, 1.0, 0)))),
    ],
  },
  {
    slug: 'camera', title: 'Camera', category, article: 'Camera', tint: 'orange', axis: 'z', view: [-54, 18],
    summary: 'A dark box with one carefully timed hole in it.',
    what: 'An instrument that captures images, either with an electronic sensor or on a light-sensitive material such as film.',
    parts: [
      p('Rear screen', 'black', 'Shows the picture before and after you take it.', () => group(board(panel(1.7, 1.2, 0.08, -0.35, -0.1), -0.56, -0.48), ...[[1.0, 0.2], [1.0, -0.15]].map(([x, y]) => at(facing(disc(0.1, -0.56, -0.48, 'grey')), x, y, 0)))),
      p('Main board', 'green', 'Turns the light readings into a picture file.', () => at(turn(circuit(2.3, 1.4, 0, [[-0.5, 0, 0.5, 0.5], [0.5, 0.2, 0.4, 0.3]]), H, 0, 0), 0, -0.1, -0.4)),
      p('Sensor', 'golden', 'Counts the light that lands on each of its tiny squares.', () => group(board(panel(1.1, 0.8, 0.04, 0, -0.05), -0.3, -0.24, 'black'), board(panel(0.9, 0.62, 0.02, 0, -0.05), -0.24, -0.21, 'leaf'))),
      p('Shutter', 'grey', 'Opens for just as long as the picture needs.', () => group(board(holed(panel(1.3, 1.0, 0.05, 0, -0.05), panel(0.92, 0.64, 0.02, 0, -0.05)), -0.17, -0.1), ...[0, 1, 2].map((i) => box(0.94, 0.13, 0.015, 0, 0.2 - i * 0.12, -0.14, 'black', 0.004)))),
      p('Body', 'red', 'Keeps out every ray that did not come through the lens.', () => group(board(holed(panel(2.8, 1.75, 0.2, 0, -0.08), circle(0.62, 0, -0.05)), -0.45, 0.35, undefined, 0.04), board(poly([[-0.5, 0.75], [0.5, 0.75], [0.34, 1.1], [-0.34, 1.1]]), -0.35, 0.25), at(disc(0.13, 0.78, 0.9, 'aluminium'), 1.0, 0, 0), at(disc(0.2, 0.78, 0.88, 'black'), -1.0, 0, -0.05), box(0.42, 1.4, 0.14, -1.12, -0.1, 0.36, 'black', 0.06))),
      p('Mount', 'steel', 'A ring that lets you change lenses.', () => at(facing(group(pipe(0.7, 0.58, 0.35, 0.45), at(ball(0.05, 'white'), 0, 0.45, -0.64))), 0, -0.05, 0)),
      p('Lens barrel', 'black', 'Slides the glass back and forth to focus.', () => at(facing(group(pipe(0.62, 0.52, 0.45, 1.2), around(40, () => box(0.03, 0.3, 0.05, 0.62, 0.8, 0, 'grey', 0.01)), pipe(0.66, 0.54, 1.12, 1.3))), 0, -0.05, 0)),
      p('Front glass', 'glass', 'Bends the light so that it meets on the sensor.', () => at(facing(lathe([[0, 1.05], [0.5, 1.05], [0.5, 1.1], [0.3, 1.2], [0, 1.24]])), 0, -0.05, 0)),
    ],
  },
  {
    slug: 'game-controller', title: 'Game controller', category, article: 'Game controller', tint: 'cobalt', axis: 'y', view: [18, 40],
    summary: 'Every wish your thumbs have, as a set of small switches.',
    what: 'An input device for playing a video game. Gamepads and joysticks are common kinds, and keyboards and mice can serve too.',
    parts: (() => {
      const outline = () => mirrored([[0, 0.72], [1.0, 0.8], [1.55, 0.55], [1.85, -0.35], [1.75, -0.95], [1.35, -0.95], [0.85, -0.3], [0, -0.22]]);
      return [
        p('Lower shell', 'black', 'The half your fingers curl around.', () => plate(outline(), -0.3, -0.05, undefined, 0.09)),
        p('Motors', 'steel', 'Spin a lopsided weight to make the controller rumble.', () => group(...[-1, 1].map((x) => at(turn(group(disc(0.13, -0.16, 0.16), at(disc(0.13, 0.18, 0.28, 'golden'), 0.05, 0, 0)), 0, 0, H), 1.4 * x, 0.0, 0.35))), { count: 2 }),
        p('Circuit board', 'green', 'Reads the switches and sends the result to the game.', () => group(plate(panel(2.3, 0.72, 0.1, 0, 0.25), 0.0, 0.05), box(0.4, 0.06, 0.3, 0, 0.08, -0.25, 'black', 0.01))),
        p('Sticks', 'rubber', 'Lean them a little or a lot. They report how far.', () => group(...[-0.62, 0.62].map((x) => at(group(disc(0.08, 0.05, 0.5, 'grey'), lathe([[0, 0.48], [0.2, 0.48], [0.24, 0.55], [0.2, 0.62], [0.1, 0.58], [0, 0.58]])), x, 0, 0.05))), { count: 2 }),
        p('Direction pad', 'grey', 'One cross over four switches.', () => at(group(box(0.44, 0.14, 0.15, 0, 0.32, 0), box(0.15, 0.14, 0.44, 0, 0.32, 0)), -1.18, 0, -0.32)),
        p('Buttons', 'yellow', 'Simple on and off, for jump, shoot and everything else.', () => at(group(...([[0, -0.2, 'yellow'], [0.2, 0, 'red'], [0, 0.2, 'leaf'], [-0.2, 0, 'sky']] as const).map(([x, z, f]) => at(disc(0.09, 0.2, 0.4, f), x, 0, z))), 1.18, 0, -0.32), { count: 4 }),
        p('Upper shell', 'white', 'Holds every button in the place your thumbs expect.', () => plate(holed(outline(), circle(0.25, -0.62, -0.05), circle(0.25, 0.62, -0.05), panel(0.48, 0.48, 0.05, -1.18, 0.32), circle(0.33, 1.18, 0.32)), 0.06, 0.3, undefined, 0.07)),
      ];
    })(),
  },
  {
    slug: 'robot-vacuum', title: 'Robot vacuum', category, article: 'Robotic vacuum cleaner', tint: 'cream', axis: 'y', view: [32, 30],
    summary: 'A dustpan that knows where the wall is, and goes round it.',
    what: 'A vacuum cleaner that drives itself, using sensors, programmable controllers and set cleaning routines.',
    parts: [
      p('Brushes', 'yellow', 'Sweep the dust from the corners into its path.', () => group(at(turn(group(disc(0.16, -1.1, 1.1, 'yellow'), ...Array.from({ length: 6 }, (_, i) => turn(box(0.05, 2.1, 0.44, 0, 0, 0, 'red', 0.02), 0, i * 0.524, 0))), 0, 0, H), 0, -0.02, -0.35), at(around(3, () => turn(box(0.6, 0.02, 0.05, 0.3, 0, 0, 'black', 0.008), 0, 0, -0.06)), 0.95, 0, -1.05))),
      p('Wheels', 'rubber', 'Two driven wheels. It steers by turning them at different speeds.', () => group(...[-1, 1].map((x) => at(turn(group(disc(0.3, -0.12, 0.12), disc(0.16, -0.13, 0.13, 'white')), 0, 0, H), 1.05 * x, 0.1, 0.15)), at(ball(0.13, 'grey'), 0, 0.0, -1.15)), { count: 2 }),
      p('Chassis', 'grey', 'The floor plate that everything is mounted on.', () => plate(holed(circle(1.5), panel(2.3, 0.5, 0.05, 0, 0.35), panel(0.34, 0.7, 0.05, 1.05, -0.15), panel(0.34, 0.7, 0.05, -1.05, -0.15)), 0.1, 0.22)),
      p('Battery', 'black', 'Enough charge to clean, and to drive itself home.', () => box(0.95, 0.24, 0.5, 0, 0.36, 0.0, 'orange', 0.06)),
      p('Circuit board', 'green', 'Plans the route.', () => at(circuit(0.9, 0.6, 0.3, [[0, 0, 0.3, 0.3]]), 0, 0, -0.72)),
      p('Dust bin', 'sky', 'Collects the dirt behind a filter.', () => group(at(tub(1.5, 0.75, 0.42, 0.05, 0.12), 0, 0.24, 0.85), box(1.3, 0.3, 0.06, 0, 0.45, 0.6, 'white', 0.01))),
      p('Bumper and shell', 'white', 'The bumper presses a switch when it touches something.', () => group(pipe(1.55, 1.46, 0.12, 0.72), pipe(1.5, 0.32, 0.7, 0.78), pipe(1.35, 1.32, 0.78, 0.79, 'grey'))),
      p('Laser turret', 'black', 'Spins and measures the distance to everything around it.', () => group(disc(0.36, 0.72, 0.8, 'grey'), pipe(0.3, 0.26, 0.8, 0.92, 'glass'), disc(0.15, 0.8, 0.92, 'red'), disc(0.33, 0.92, 1.0))),
    ],
  },
  {
    slug: 'torch', title: 'Torch', category, article: 'Flashlight', tint: 'sun', axis: 'x', view: [30, 18],
    summary: 'A battery, a switch and a mirror that points all the light one way.',
    what: 'A portable electric lamp held in the hand. LEDs have largely replaced the small filament bulbs that it used to have.',
    parts: [
      p('End cap', 'red', 'Unscrews to change the batteries.', () => lying(group(lathe([[0, -2.05], [0.3, -2.05], [0.38, -1.95], [0.38, -1.7], [0, -1.7]]), disc(0.32, -1.7, -1.55, 'grey')))),
      p('Spring', 'steel', 'Presses the batteries together and completes the circuit.', () => lying(coil(0.18, -1.55, -1.25, 3, 0.022))),
      p('Batteries', 'yellow', 'Two cells, end to end, to add up their voltage.', () => lying(group(...[-1.2, -0.3].map((y) => group(disc(0.25, y, y + 0.6, 'black'), disc(0.25, y + 0.6, y + 0.8), disc(0.08, y + 0.8, y + 0.87, 'steel'))))), { count: 2 }),
      p('Body', 'red', 'A tube that keeps the cells in line. It is drawn cut open here.', () => lying(group(pipe(0.36, 0.29, -1.7, 0.6, undefined, OPEN), ...[-1.4, -1.25, -1.1, -0.95].map((y) => pipe(0.38, 0.35, y, y + 0.07, 'black', OPEN)))), { to: [0, 0.95, 0] }),
      p('Switch', 'black', 'Opens and closes the only gap in the circuit.', () => box(0.4, 0.12, 0.2, 0.2, 0.4, 0, undefined, 0.05), { to: [0, 1.4, 0] }),
      p('Lamp', 'light', 'Makes the light.', () => lying(group(at(ball(0.1), 0, 0.86, 0), disc(0.2, 0.68, 0.76, 'green'), disc(0.13, 0.76, 0.84, 'white')))),
      p('Reflector', 'aluminium', 'A curved mirror that gathers the light into a beam.', () => lying(lathe([...soft([[0.13, 0.78], [0.34, 0.95], [0.52, 1.35]], 16), ...soft([[0.56, 1.35], [0.38, 0.92], [0.17, 0.74]], 16)]))),
      p('Head', 'red', 'Holds the mirror and the window.', () => lying(group(lathe([[0.36, 0.55], [0.4, 0.55], [0.64, 1.1], [0.64, 1.5], [0.58, 1.5], [0.58, 1.12]], undefined, OPEN), ring(0.62, 0.04, 1.48, 'black')))),
      p('Window', 'glass', 'Keeps rain and fingers off the mirror.', () => lying(disc(0.57, 1.4, 1.45))),
    ],
  },
  {
    slug: 'plug', title: 'Plug', category: 'Electrical Engineering', article: 'AC power plugs and sockets', tint: 'tomato', axis: 'z', view: [-38, 20],
    summary: 'Metal pins, screwed to wires, in a box made to keep you away from both.',
    what: 'The connector on an electrical device, often at the end of a cable. It fits a socket fixed to a building to draw mains power.',
    parts: [
      p('Pins', 'golden', 'Slide into the socket and carry the current.', () => group(...[-0.42, 0.42].map((x) => box(0.24, 0.12, 0.95, x, -0.25, -0.72, undefined, 0.02)), box(0.14, 0.32, 1.1, 0, 0.42, -0.78, undefined, 0.02)), { count: 3 }),
      p('Base', 'white', 'Holds the pins at exactly the right spacing.', () => board(holed(mirrored([[0, 0.95], [0.6, 0.75], [0.95, 0.1], [0.9, -0.7], [0.6, -0.85], [0, -0.85]]), panel(0.24, 0.12, 0.01, -0.42, -0.25), panel(0.24, 0.12, 0.01, 0.42, -0.25), panel(0.14, 0.32, 0.01, 0, 0.42)), -0.28, -0.1)),
      p('Terminals', 'steel', 'Screws that clamp each wire to its pin.', () => group(...[[-0.42, -0.25], [0.42, -0.25], [0, 0.42]].map(([x, y]) => group(box(0.26, 0.24, 0.2, x, y, 0.02, 'golden', 0.02), at(facing(disc(0.08, 0.12, 0.16)), x, y, 0)))), { count: 3 }),
      p('Fuse', 'glass', 'A thin wire that melts first, and so cuts the power when too much flows.', () => at(group(disc(0.075, -0.2, 0.2, 'white'), disc(0.085, -0.28, -0.18, 'steel'), disc(0.085, 0.18, 0.28, 'steel')), 0.42, 0.14, 0.02)),
      p('Cable', 'black', 'Separate wires, each in its own colour.', () => group(wire([[0, -1.9, 0], [0, -1.2, 0], [0, -0.75, 0.02]], 0.13), wire([[0, -0.8, 0.02], [-0.2, -0.55, 0.1], [-0.42, -0.35, 0.05]], 0.045, 'blue'), wire([[0, -0.8, 0.02], [0.2, -0.6, 0.1], [0.42, -0.35, 0.05]], 0.045, 'soil'), wire([[0, -0.8, 0.02], [0.03, -0.2, 0.12], [0, 0.32, 0.05]], 0.045, 'green'))),
      p('Cover', 'white', 'Keeps fingers away from everything live.', () => group(board(mirrored([[0, 0.95], [0.6, 0.75], [0.95, 0.1], [0.9, -0.7], [0.6, -0.85], [0, -0.85]]), 0.2, 0.42, undefined, 0.08), at(facing(group(disc(0.1, 0.4, 0.44, 'steel'))), 0, 0.05, 0))),
    ],
  },
] satisfies Thing[];
