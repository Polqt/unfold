import {
  around, at, ball, board, box, chance, circle, coil, disc, group, holed, lathe, lying, many, ngon,
  OPEN, type Point, part as p, panel, pipe, plate, poly, ring, rod, soft, spin, type Thing, tub,
  turn, wire, Y,
} from './kit';

const category = 'Everyday Objects';
const H = Math.PI / 2;
const dollShape = soft([[0.5, 0], [0.72, 0.5], [0.7, 0.95], [0.46, 1.32], [0.5, 1.62], [0.36, 1.95], [0, 2.08]]);
const doll = (k: number, coat: 'red' | 'blue' | 'green' | 'orange', scarf: 'yellow' | 'pink' | 'sky' | 'white') => () => {
  const s = (points: Point[]) => points.map(([r, y]): Point => [r * k, y * k]);
  return group(
    lathe(s([[0, 0], ...dollShape.filter(([, y]) => y <= 1.3), [0, 1.3]]), coat),
    lathe(s([[0, 1.3], ...dollShape.filter(([, y]) => y > 1.3)]), scarf),
    at(ball(0.34 * k, 'cream', 1, 1, 0.5), 0, 1.62 * k, 0.36 * k),
    ...[-1, 1].map((x) => at(ball(0.035 * k, 'black'), 0.11 * k * x, 1.66 * k, 0.525 * k)),
    ...[-1, 1].map((x) => at(ball(0.05 * k, 'pink', 1, 1, 0.4), 0.19 * k * x, 1.55 * k, 0.5 * k)),
    at(ball(0.3 * k, 'white', 0.9, 1.1, 0.35), 0, 0.72 * k, 0.66 * k),
    ...[0, 1, 2, 3, 4].map((i) => at(ball(0.085 * k, scarf, 1, 1, 0.5), 0.12 * k * Math.sin(i * 1.257), (0.72 + 0.12 * Math.cos(i * 1.257)) * k, 0.77 * k)),
  );
};
const FACES = [['white', 1, 1], ['yellow', 1, -1], ['red', 0, 1], ['orange', 0, -1], ['green', 2, 1], ['blue', 2, -1]] as const;
/** The pieces of a Rubik's Cube that show a given number of coloured faces. */
const cubies = (shown: number) => () => {
  const all = [];
  for (let i = 0; i < 27; i++) {
    const c = [(i % 3) - 1, (Math.floor(i / 3) % 3) - 1, Math.floor(i / 9) - 1];
    if (c.filter(Boolean).length !== shown) continue;
    const [x, y, z] = c.map((v) => v * 0.7);
    all.push(box(0.68, 0.68, 0.68, x, y, z, 'black', 0.07));
    for (const [finish, axis, side] of FACES) {
      if (c[axis] !== side) continue;
      const d = [0.56, 0.56, 0.56];
      d[axis] = 0.03;
      const at = [x, y, z];
      at[axis] += side * 0.345;
      all.push(box(d[0], d[1], d[2], at[0], at[1], at[2], finish, 0.014));
    }
  }
  return group(...all);
};
const half = (side: 1 | -1) => () => {
  const wall = board(holed(panel(2, 2.8, 0.28), panel(1.88, 2.68, 0.24)), side > 0 ? 0.01 : -0.4, side > 0 ? 0.4 : -0.01);
  return group(
    wall,
    board(panel(2, 2.8, 0.28), side > 0 ? 0.36 : -0.46, side > 0 ? 0.46 : -0.36, undefined, 0.04),
    ...[-0.64, -0.32, 0, 0.32, 0.64].map((x) => box(0.1, 2.3, 0.08, x, 0, side * 0.46)),
  );
};

export default [
  {
    slug: 'pencil', title: 'Pencil', category, article: 'Pencil', tint: 'sky', axis: 'x', view: [18, 20],
    summary: 'A stick of soft pigment, wrapped in wood so that it neither snaps nor stains your hand.',
    what: 'A writing or drawing tool with a solid core inside a protective casing. It marks by wearing away, leaving a trail of core on the paper.',
    parts: [
      p('Eraser', 'pink', 'Lifts the mark off the paper again.', () => lying(disc(0.21, -2.1, -1.7, undefined, 0.21))),
      p('Ferrule', 'aluminium', 'A crimped metal sleeve that grips the eraser and the wood together.', () => lying(group(pipe(0.25, 0.215, -1.88, -1.48), ring(0.25, 0.022, -1.8), ring(0.25, 0.022, -1.72), ring(0.25, 0.022, -1.56)))),
      p('Casing', 'yellow', 'Wood that supports the core. Its flat sides stop the pencil rolling away.', () => lying(group(plate(holed(ngon(6, 0.25), circle(0.085)), -1.6, 1.15), lathe([[0.085, 1.15], [0.235, 1.15], [0.095, 1.68], [0.085, 1.68]], 'bread')))),
      p('Core', 'black', 'The part that writes: it rubs off on the paper as it moves.', () => lying(lathe([[0, -1.6], [0.08, -1.6], [0.08, 1.66], [0.012, 1.95], [0, 1.95]]))),
    ],
  },
  {
    slug: 'fountain-pen', title: 'Fountain pen', category, article: 'Fountain pen', tint: 'sun', axis: 'x', view: [22, 22],
    summary: 'A pen that carries its own ink and feeds it to a split metal tip.',
    what: 'A writing instrument that puts water-based ink on paper through a metal nib. Its internal reservoir ended the need to keep dipping.',
    parts: [
      p('Cap', 'blue', 'Covers the nib so that the ink does not dry. Here it is parked on the back.', () => lying(group(lathe([[0.27, -1.5], [0.31, -1.5], [0.3, -2.75], [0.16, -2.95], [0, -2.95], [0, -2.88], [0.26, -2.7]]), pipe(0.325, 0.3, -1.62, -1.5, 'golden'), at(turn(box(0.07, 1.0, 0.05, 0, 0, 0, 'golden'), 0, 0, 0), 0, -2.1, 0.37), at(ball(0.07, 'golden'), 0, -1.62, 0.36)))),
      p('Barrel', 'blue', 'The handle, and a sleeve that protects the ink.', () => lying(lathe([[0.2, 0.35], [0.28, 0.35], [0.28, -1.4], [0.2, -2.3], [0, -2.3], [0, -2.2], [0.15, -2.2], [0.2, -1.4]]))),
      p('Ink reservoir', 'sky', 'Holds the ink inside the pen.', () => lying(group(disc(0.15, -1.5, 0.3), pipe(0.17, 0.15, -1.55, -0.7, 'aluminium')))),
      p('Grip', 'black', 'Where the fingers sit. It joins the barrel to the nib.', () => lying(lathe([[0.1, 0.36], [0.26, 0.36], [0.2, 1.1], [0.23, 1.2], [0.1, 1.2]]))),
      p('Feed', 'ink', 'Leads ink from the reservoir to the nib.', () => lying(group(disc(0.09, 0.5, 1.2), ...Array.from({ length: 5 }, (_, i) => at(box(0.2, 0.03, 0.12), 0, 1.28 + i * 0.07, -0.05)), at(box(0.14, 0.7, 0.07), 0, 1.4, -0.05)))),
      p('Nib', 'golden', 'A springy metal point. A slit carries the ink down to the paper.', () => lying(at(board(holed(poly([[-0.15, 1.0], [0.15, 1.0], [0.2, 1.4], [0.11, 1.75], [0.015, 2.1], [-0.015, 2.1], [-0.11, 1.75], [-0.2, 1.4]]), circle(0.045, 0, 1.48), poly([[-0.008, 1.52], [0.008, 1.52], [0.006, 2.08], [-0.006, 2.08]])), 0, 0.035), 0, 0, 0.03))),
    ],
  },
  {
    slug: 'marker-pen', title: 'Marker pen', category, article: 'Marker pen', tint: 'mint', axis: 'x', view: [22, 20],
    summary: 'A soaked sponge in a tube, with a firm felt tip to draw with.',
    what: 'A pen with its own ink source and a tip made of porous, pressed fibres such as felt.',
    parts: [
      p('End plug', 'red', 'Seals the back once the ink is in.', () => lying(group(disc(0.34, -1.75, -1.6), disc(0.27, -1.6, -1.35)))),
      p('Barrel', 'white', 'A plastic tube that keeps the ink off your hand.', () => lying(group(pipe(0.34, 0.28, -1.6, 0.75), pipe(0.345, 0.335, -1.1, 0.3, 'red')))),
      p('Ink core', 'felt', 'A bundle of fibres that holds the ink like a sponge.', () => lying(disc(0.26, -1.35, 0.7))),
      p('Neck', 'grey', 'Holds the tip steady against the ink core.', () => lying(lathe([[0.1, 0.72], [0.33, 0.72], [0.33, 0.85], [0.2, 1.05], [0.16, 1.3], [0.1, 1.3]]))),
      p('Tip', 'red', 'Pressed fibres that draw ink forwards and spread it on the paper.', () => lying(lathe([[0, 0.6], [0.09, 0.6], [0.1, 1.4], [0.05, 1.6], [0, 1.62]]))),
      p('Cap', 'red', 'Closes tightly, so that the ink cannot dry out.', () => lying(group(lathe([[0.33, 0.86], [0.37, 0.86], [0.34, 1.9], [0.28, 2.0], [0, 2.0], [0, 1.92], [0.26, 1.9]]), at(box(0.1, 0.8, 0.06), 0, 1.35, 0.39)))),
    ],
  },
  {
    slug: 'pencil-sharpener', title: 'Pencil sharpener', category, article: 'Pencil sharpener', tint: 'pink', axis: 'y', view: [32, 30],
    summary: 'A cone-shaped hole with a blade along one side. Turn the pencil and it peels itself to a point.',
    what: 'A tool that renews a pencil point by shaving away its worn surface, by hand or with a motor.',
    parts: [
      p('Pencil', 'yellow', 'Turned in the hole, it meets the blade at the same angle all the way round.', () => at(turn(group(plate(ngon(6, 0.3), -2.3, -0.5), lathe([[0, -0.5], [0.28, -0.5], [0.08, 0.35], [0, 0.35]], 'bread'), lathe([[0, 0.35], [0.08, 0.35], [0, 0.6]], 'black')), -H, 0, 0), 0, 0.7, 0.2), { to: [0, 0, 1.6] }),
      p('Body', 'blue', 'Guides the pencil in at a fixed angle. Its waisted sides give a firm grip.', () => group(board(holed(poly([[-0.8, 0], [0.8, 0], [0.62, 0.35], [0.62, 0.9], [0.75, 1.22], [-0.75, 1.22], [-0.62, 0.9], [-0.62, 0.35]]), circle(0.36, 0, 0.7)), -0.95, 0.95, 'blue', 0.03), ...[0.35, 0.5, 0.65, 0.8].flatMap((y) => [-1, 1].map((x) => box(0.06, 0.07, 1.6, 0.63 * x, y, 0, 'blue'))))),
      p('Blade', 'steel', 'Takes a thin shaving of wood and core with every turn.', () => at(turn(board(holed(panel(1.5, 0.8, 0.03), circle(0.13)), 0, 0.05), -H, 0.12, 0), 0, 1.24, 0)),
      p('Screw', 'golden', 'Holds the blade down, and lets you replace it.', () => group(disc(0.2, 1.3, 1.4), disc(0.1, 0.95, 1.3), box(0.3, 0.03, 0.05, 0, 1.4, 0, 'black'))),
    ],
  },
  {
    slug: 'book', title: 'Book', category, article: 'Book', tint: 'orange', axis: 'y', view: [32, 34],
    summary: 'A stack of folded paper, fastened along one edge and wrapped in a hinge.',
    what: 'A long written work, usually printed on many sheets that are bound into a block and glued into a folding cover.',
    parts: [
      p('Back cover', 'blue', 'Stiff board that guards the last pages.', () => box(2.1, 0.09, 2.9, 0, 0.045, 0)),
      p('Endpaper', 'yellow', 'A strong sheet that glues the pages to the cover.', () => box(1.96, 0.025, 2.7, -0.02, 0.105, 0, undefined, 0.01)),
      p('Book block', 'cream', 'All the pages, folded and bound together along the spine.', () => group(...Array.from({ length: 9 }, (_, i) => box(1.94, 0.056, 2.68, -0.02, 0.15 + i * 0.06, 0, i % 2 ? 'white' : 'cream', 0.012)))),
      p('Spine', 'blue', 'The hinge of the book. It carries the title on a shelf.', () => group(box(0.09, 0.8, 2.9, -1.05, 0.39, 0), box(0.02, 0.4, 0.9, -1.1, 0.39, 0.4, 'yellow')), { to: [-0.9, 0.5, 0] }),
      p('Ribbon', 'red', 'Marks the page where you stopped.', () => group(box(0.1, 0.012, 3.1, 0.4, 0.68, 0.2, undefined, 0.005), box(0.1, 0.4, 0.012, 0.4, 0.5, 1.75, undefined, 0.005))),
      p('Front cover', 'blue', 'Stiff board that names the book and guards the first pages.', () => group(box(2.1, 0.09, 2.9, 0, 0.745, 0), box(1.3, 0.02, 0.9, 0.05, 0.795, -0.55, 'cream', 0.01), at(disc(0.36, 0, 0.02, 'yellow'), 0.05, 0.79, 0.6))),
    ],
  },
  {
    slug: 'candle', title: 'Candle', category, article: 'Candle', tint: 'cobalt', axis: 'y', view: [30, 18],
    summary: 'A lamp that is its own fuel tank, and burns it from the top down.',
    what: 'A wick set in wax, or in another solid that burns. It gives light, warmth and sometimes scent.',
    parts: [
      p('Holder', 'yellow', 'Keeps the candle upright and catches the drips.', () => group(lathe([[0, 0], [0.8, 0], [1.05, 0.22], [1.0, 0.26], [0.76, 0.08], [0, 0.08]], 'yellow'), pipe(0.52, 0.45, 0.06, 0.5, 'yellow'), at(turn(ring(0.24, 0.06, 0, 'yellow'), H, 0, 0), 1.2, 0.3, 0))),
      p('Wax', 'cream', 'The fuel. It melts near the flame and climbs the wick.', () => group(lathe([[0.06, 0.1], [0.44, 0.1], [0.44, 2.2], [0.4, 2.28], [0.3, 2.2], [0.06, 2.12]]), ...[[0.4, 0.9, 1.2], [1.6, 0.6, 1.5], [2.7, 1.1, 1.0], [5.6, 0.5, 1.6]].map(([a, l]) => group(rod([0.44 * Math.sin(a), 2.18, 0.44 * Math.cos(a)], [0.45 * Math.sin(a), 2.2 - l, 0.45 * Math.cos(a)], 0.05), at(ball(0.075, undefined, 1, 1.4, 1), 0.45 * Math.sin(a), 2.2 - l, 0.45 * Math.cos(a)))))),
      p('Wick', 'black', 'A cord that carries melted wax up into the flame.', () => wire([[0, 0.2, 0], [0, 1.4, 0], [0, 2.3, 0], [0.04, 2.5, 0]], 0.03)),
      p('Flame', 'orange', 'Burns wax vapour. The wick itself burns away only slowly.', () => group(lathe(soft([[0, 2.35], [0.2, 2.6], [0.17, 2.9], [0, 3.4]]), 'orange'), lathe(soft([[0, 2.32], [0.21, 2.5], [0.12, 2.62], [0, 2.63]]), 'yellow'))),
    ],
  },
  {
    slug: 'light-bulb', title: 'Light bulb', category: 'Electrical Engineering', article: 'Incandescent light bulb', tint: 'sun', axis: 'y', view: [28, 14],
    summary: 'A wire so hot that it glows, kept alive by the lack of air around it.',
    what: 'An electric lamp that lights by heating a filament until it glows. The glass bulb is empty or filled with an inert gas, to protect the filament.',
    parts: [
      p('Contact', 'copper', 'Touches the bottom of the socket and lets the current in.', () => group(disc(0.13, -1.62, -1.5), disc(0.34, -1.5, -1.36, 'black', 0.4))),
      p('Screw cap', 'golden', 'Holds the bulb in its socket and closes the circuit.', () => group(pipe(0.44, 0.4, -1.36, -0.55), ...[0, 1, 2, 3].map((i) => ring(0.44, 0.055, -1.24 + i * 0.18)))),
      p('Glass stem', 'glass', 'Carries the wires and seals them into the bulb.', () => lathe([[0, -0.75], [0.3, -0.75], [0.12, -0.45], [0.08, 0.1], [0.12, 0.18], [0, 0.2]])),
      p('Support wires', 'steel', 'Feed the filament and hold it in place.', () => group(...[-1, 1].map((x) => wire([[0.06 * x, -1.2, 0], [0.08 * x, -0.2, 0], [0.2 * x, 0.3, 0], [0.5 * x, 0.85, 0]], 0.02)), rod([0, 0.18, 0], [0, 0.82, 0], 0.014))),
      p('Filament', 'light', 'A thin coiled wire. It resists the current, heats up and glows.', () => { const c = coil(0.05, -0.5, 0.5, 16, 0.014); return at(turn(c, 0, 0, H), 0, 0.86, 0); }),
      p('Bulb', 'glass', 'Keeps air away from the filament, which would burn in it.', () => lathe([...soft([[0.38, -0.6], [0.42, -0.2], [0.8, 0.45], [0.95, 0.95], [0.7, 1.6], [0, 1.9]]), ...soft([[0, 1.86], [0.67, 1.57], [0.91, 0.95], [0.77, 0.47], [0.38, -0.2], [0.35, -0.6]])])),
    ],
  },
  {
    slug: 'matchbox', title: 'Matchbox', category, article: 'Matchbox', tint: 'leaf', axis: 'x', view: [36, 30],
    summary: 'A drawer in a sleeve, with the lighting surface printed on the side.',
    what: 'A case for matches, usually a box with a sliding drawer and a coarse striking surface along its edges.',
    parts: [
      p('Sleeve', 'yellow', 'Covers the drawer. Its rough brown sides light the match.', () => group(turn(board(holed(panel(1.7, 0.7, 0.03), panel(1.62, 0.62, 0.02)), -1.3, 1.3), 0, H, 0), ...[-1, 1].map((z) => box(2.5, 0.5, 0.02, 0, 0, 0.86 * z, 'soil', 0.005)), box(1.5, 0.02, 0.9, 0, 0.355, 0, 'red', 0.005), at(disc(0.3, 0, 0.02, 'white'), 0, 0.36, 0))),
      p('Drawer', 'cardboard', 'Slides out from either end and keeps the matches in line.', () => at(tub(2.5, 1.56, 0.5, 0.04, 0.03), 0.95, -0.29, 0)),
      p('Matches', 'wood', 'Wooden sticks with a head that catches fire when it is rubbed.', () => group(...Array.from({ length: 13 }, (_, i) => { const z = -0.66 + (i % 7) * 0.22; const y = -0.16 + Math.floor(i / 7) * 0.13; return group(box(2.1, 0.09, 0.09, 0.9, y, z), at(ball(0.085, 'red', 1.5, 1, 1), 1.98, y, z)); })), { count: 13, to: [1.2, 1.15, 0] }),
    ],
  },
  {
    slug: 'toothbrush', title: 'Toothbrush', category, article: 'Toothbrush', tint: 'cobalt', axis: 'y', view: [24, 28],
    summary: 'Tufts of fine bristles at the end of a stick shaped to reach the back teeth.',
    what: 'A brush for the teeth, gums and tongue: a head of tightly packed bristles on a handle that reaches awkward places.',
    parts: [
      p('Handle', 'white', 'Gives you reach and control.', () => plate(poly([[-2.3, -0.1], [-2.2, -0.2], [-1.2, -0.24], [-0.3, -0.17], [0.6, -0.1], [1.2, -0.1], [1.5, -0.24], [2.2, -0.24], [2.4, -0.1], [2.4, 0.1], [2.2, 0.24], [1.5, 0.24], [1.2, 0.1], [0.6, 0.1], [-0.3, 0.17], [-1.2, 0.24], [-2.2, 0.2], [-2.3, 0.1]]), 0, 0.2, undefined, 0.06)),
      p('Grip', 'pink', 'Soft rubber that does not slip when it is wet.', () => group(at(plate(panel(1.4, 0.3, 0.14), 0.16, 0.25, undefined, 0.03), -1.3, 0, 0), ...[0, 1, 2, 3].map((i) => box(0.05, 0.06, 0.22, -1.7 + i * 0.2, 0.26, 0, 'white')))),
      p('Outer bristles', 'sky', 'Longer and softer, to sweep along the gums.', () => many(22, (i) => { const a = (i / 22) * Math.PI * 2; return rod([1.92 + 0.38 * Math.cos(a), 0.15, 0.17 * Math.sin(a)], [1.92 + 0.42 * Math.cos(a), 0.78, 0.19 * Math.sin(a)], 0.045); })),
      p('Inner bristles', 'yellow', 'Shorter, to scrub the chewing surfaces.', () => many(12, (i) => rod([1.68 + (i % 6) * 0.097, 0.15, i < 6 ? -0.055 : 0.055], [1.68 + (i % 6) * 0.097, 0.66, i < 6 ? -0.055 : 0.055], 0.045))),
    ],
  },
  {
    slug: 'lipstick', title: 'Lipstick', category, article: 'Lipstick', tint: 'pink', axis: 'y', view: [30, 16],
    summary: 'A stick of coloured wax on a small spiral lift.',
    what: 'A cosmetic that colours the lips, often made of wax and oil with pigments added.',
    parts: [
      p('Base', 'black', 'The part you hold while the other hand turns.', () => lathe([[0, 0], [0.5, 0], [0.5, 0.95], [0.42, 0.95], [0.42, 0.08], [0, 0.08]])),
      p('Spiral', 'plastic-ivory', 'Turns the twist of your fingers into a slow climb.', () => group(pipe(0.4, 0.34, 0.1, 1.25), coil(0.4, 0.2, 1.15, 3, 0.022, 'grey'))),
      p('Inner tube', 'golden', 'Guides the cup straight up.', () => group(pipe(0.44, 0.41, 0.9, 1.6), ring(0.46, 0.035, 0.97))),
      p('Cup', 'aluminium', 'Holds the foot of the stick and rides the spiral.', () => lathe([[0, 1.0], [0.33, 1.0], [0.33, 1.65], [0.3, 1.65], [0.3, 1.06], [0, 1.06]])),
      p('Stick', 'red', 'Wax, oil and pigment. The slanted tip follows the lip.', () => { const m = disc(0.29, 1.1, 2.6); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) if (v.getY(i) > 2) v.setY(i, 2.35 + v.getX(i) * 0.9); m.geometry.computeVertexNormals(); return m; }),
      p('Cap', 'black', 'Clicks over the stick and keeps it clean. It is drawn cut open here.', () => lathe([[0.45, 1.02], [0.5, 1.02], [0.5, 3.05], [0, 3.05], [0, 2.98], [0.45, 2.98]], undefined, OPEN)),
    ],
  },
  {
    slug: 'umbrella', title: 'Umbrella', category, article: 'Umbrella', tint: 'lilac', axis: 'y', view: [26, 12],
    summary: 'A roof that folds: ribs, hinges and a skin stretched between them.',
    what: 'A folding canopy on ribs of wood or metal, mounted on a pole, that shelters a person from rain or sun.',
    parts: [
      p('Handle', 'wood', 'A hook to hold it by, or to hang it up.', () => wire([[0, -1.3, 0], [0, -1.75, 0], [0.08, -2.0, 0], [0.3, -2.1, 0], [0.52, -2.0, 0], [0.58, -1.8, 0]], 0.08)),
      p('Shaft', 'steel', 'The spine. Everything else slides or hinges on it.', () => rod([0, -1.4, 0], [0, 1.0, 0], 0.04)),
      p('Runner', 'black', 'Slides up the shaft to open the ribs and locks at the top.', () => pipe(0.1, 0.045, -0.12, 0.14)),
      p('Stretchers', 'aluminium', 'Struts that push the ribs outwards.', () => around(8, () => rod([0.08, 0.05, 0], [0.92, 0.72, 0], 0.018)), { count: 8 }),
      p('Ribs', 'steel', 'Bend under the cloth and keep it tight.', () => around(8, () => wire([[0.04, 0.96, 0], [0.6, 0.86, 0], [1.2, 0.5, 0], [1.66, -0.06, 0]], 0.02)), { count: 8 }),
      p('Canopy', 'red', 'Cloth that sheds the rain over the edge.', () => lathe([[0.03, 1.02], [0.6, 0.92], [1.2, 0.56], [1.7, -0.04], [1.67, -0.05], [1.18, 0.53], [0.59, 0.89], [0.03, 0.99]], undefined, undefined, 8)),
      p('Tip', 'black', 'Pins the cloth to the top of the shaft.', () => group(disc(0.12, 1.0, 1.06), rod([0, 1.05, 0], [0, 1.45, 0], 0.045, undefined, 0.02))),
    ],
  },
  {
    slug: 'suitcase', title: 'Suitcase', category, article: 'Suitcase', tint: 'sun', axis: 'z', view: [-40, 16],
    summary: 'Two shells and a zip, on four small wheels.',
    what: 'A rectangular container with a handle, used to carry clothes and other belongings on a journey.',
    parts: [
      p('Back shell', 'green', 'Half of the hard case. The handle runs down inside it.', half(-1)),
      p('Pull handle', 'aluminium', 'Slides out when you walk and back in when you lift.', () => group(...[-1, 1].map((x) => rod([0.42 * x, 0.6, -0.3], [0.42 * x, 1.95, -0.3], 0.045)), box(1.05, 0.16, 0.16, 0, 1.98, -0.3, 'black', 0.07)), { to: [0, 1.0, -0.95] }),
      p('Wheels', 'rubber', 'Swivel, so that the case rolls in any direction.', () => group(...[-0.75, 0.75].flatMap((x) => [-0.25, 0.25].map((z) => group(at(turn(disc(0.13, -0.05, 0.05), 0, 0, H), x, -1.62, z), box(0.18, 0.14, 0.18, x, -1.46, z, 'grey'))))), { count: 4, to: [0, -0.55, 0] }),
      p('Clothes', 'white', 'Folded flat to use the depth of the shell.', () => group(...(['white', 'orange', 'blue', 'yellow'] as const).map((f, i) => box(1.5, 0.52, 0.42, 0, -0.95 + i * 0.6, -0.12, f, 0.12)))),
      p('Straps', 'black', 'Pull the clothes down so that the case can close.', () => group(...[-0.4, 0.4].map((x) => box(0.1, 2.5, 0.03, x, 0, 0.12)), box(0.95, 0.14, 0.05, 0, 0, 0.14, 'grey'))),
      p('Front shell', 'green', 'The other half. A zip runs round the seam between them.', half(1)),
    ],
  },
  {
    slug: 'mattress', title: 'Mattress', category, article: 'Mattress', tint: 'lilac', axis: 'y', view: [34, 26],
    summary: 'Springs to push back, foam to soften the push, and a quilted cover to hide it all.',
    what: 'A large pad to lie on. It may be a cloth case filled with soft material, a set of metal springs, or something you inflate.',
    parts: [
      p('Base layer', 'grey', 'A firm sheet that the springs stand on.', () => box(3.2, 0.1, 2.0, 0, 0.05, 0, undefined, 0.05)),
      p('Springs', 'steel', 'Each one pushes back harder the further it is pressed.', () => many(15, (i) => at(coil(0.24, 0.12, 0.62, 3, 0.024), -1.24 + (i % 5) * 0.62, 0, -0.62 + Math.floor(i / 5) * 0.62)), { count: 15 }),
      p('Edge support', 'foam', 'Stops you sliding off when you sit on the side.', () => plate(holed(panel(3.2, 2.0, 0.12), panel(3.02, 1.82, 0.06)), 0.1, 0.62)),
      p('Firm foam', 'yellow', 'Spreads your weight across the springs.', () => box(3.2, 0.18, 2.0, 0, 0.72, 0, undefined, 0.07)),
      p('Soft foam', 'sky', 'Gives way at the shoulder and the hip.', () => box(3.2, 0.16, 2.0, 0, 0.89, 0, undefined, 0.07)),
      p('Cover', 'white', 'Quilted cloth that keeps the layers together.', () => group(box(3.24, 0.12, 2.04, 0, 1.02, 0, undefined, 0.06), ...Array.from({ length: 28 }, (_, i) => at(ball(0.21, undefined, 1, 0.3, 1), -1.38 + (i % 7) * 0.46, 1.07, -0.69 + Math.floor(i / 7) * 0.46)))),
    ],
  },
  {
    slug: 'sofa', title: 'Sofa', category, article: 'Couch', tint: 'mint', axis: 'y', view: [28, 22],
    summary: 'A padded bench. The wood does the work and the cushions take the credit.',
    what: 'Cushioned furniture that seats several people, often a bench with padded arms, springs and fitted cushions.',
    parts: [
      p('Legs', 'wood-dark', 'Lift the frame off the floor.', () => group(...[-1.5, 1.5].flatMap((x) => [-0.55, 0.55].map((z) => rod([x, -0.3, z], [x * 0.97, 0, z * 0.95], 0.05, undefined, 0.08)))), { count: 4 }),
      p('Frame', 'wood', 'A stiff wooden box that carries everyone.', () => group(plate(holed(panel(3.3, 1.5, 0.05), panel(3.05, 1.25, 0.04)), 0, 0.22), ...[-0.75, 0, 0.75].map((x) => box(0.1, 0.16, 1.3, x, 0.11, 0)))),
      p('Webbing', 'orange', 'Stretchy straps that give under the cushions.', () => group(...Array.from({ length: 9 }, (_, i) => box(0.2, 0.03, 1.4, -1.36 + i * 0.34, 0.25, 0, undefined, 0.01)), ...[-0.4, 0, 0.4].map((z) => box(3.1, 0.03, 0.18, 0, 0.27, z, 'yellow', 0.01)))),
      p('Seat cushions', 'red', 'Foam blocks in a loose cover, so that you can turn them over.', () => group(...[-1, 1].map((x) => box(1.42, 0.42, 1.3, 0.72 * x, 0.5, 0.1, 'red', 0.16))), { count: 2 }),
      p('Back', 'red', 'Holds you up from behind.', () => group(box(3.3, 1.25, 0.35, 0, 0.75, -0.68, 'red', 0.14), ...[-1, 1].map((x) => at(turn(box(1.38, 0.8, 0.3, 0, 0, 0, 'red', 0.14), -0.16), 0.72 * x, 1.02, -0.4))), { to: [0, 0.75, -1.2] }),
      p('Arms', 'red', 'Padded ends to lean on. They also stiffen the frame.', () => group(...[-1, 1].map((x) => box(0.36, 0.95, 1.6, 1.68 * x, 0.5, 0, 'red', 0.16))), { count: 2, to: [0, 0.75, 1.5] }),
      p('Pillow', 'yellow', 'Fills the corner.', () => at(turn(box(0.6, 0.6, 0.2, 0, 0, 0, undefined, 0.1), -0.25, 0.3, 0.12), 1.1, 1.0, 0.0)),
    ],
  },
  {
    slug: 'hourglass', title: 'Hourglass', category, article: 'Hourglass', tint: 'orange', axis: 'y', view: [28, 14],
    summary: 'Time, measured by how fast sand can get through a small hole.',
    what: 'A device that measures a stretch of time. Two glass bulbs meet at a narrow neck that lets sand fall from one to the other at a steady rate.',
    parts: [
      p('Base', 'wood-dark', 'A flat foot. Top and bottom match, so that you can turn it over.', () => group(disc(0.95, -1.75, -1.6), disc(0.85, -1.6, -1.5))),
      p('Fallen sand', 'sand', 'The time that has passed.', () => lathe([[0, -1.44], [0.42, -1.44], [0.62, -1.2], [0.6, -1.05], [0.3, -0.85], [0, -0.66]])),
      p('Posts', 'golden', 'Hold the two ends apart so that nothing presses on the glass.', () => group(around(3, () => rod([0.8, -1.5, 0], [0.8, 1.5, 0], 0.055)), around(3, () => at(ball(0.1), 0.8, 0, 0))), { count: 3 }),
      p('Glass', 'glass', 'Two bulbs joined at a neck that sets the pace.', () => lathe([...soft([[0.45, -1.48], [0.68, -1.1], [0.45, -0.45], [0.09, 0], [0.45, 0.45], [0.68, 1.1], [0.45, 1.48]], 60), ...soft([[0.42, 1.48], [0.64, 1.1], [0.41, 0.45], [0.05, 0], [0.41, -0.45], [0.64, -1.1], [0.42, -1.48]], 60)])),
      p('Waiting sand', 'sand', 'The time that is left.', () => group(lathe([[0, 0], [0.045, 0.02], [0.24, 0.26], [0.42, 0.5], [0.5, 0.72], [0.25, 0.64], [0, 0.55]]), rod([0, -0.85, 0], [0, 0.05, 0], 0.016))),
      p('Top', 'wood-dark', 'Becomes the base when the hour starts again.', () => group(disc(0.85, 1.5, 1.6), disc(0.95, 1.6, 1.75))),
    ],
  },
  {
    slug: 'matryoshka', title: 'Matryoshka', category, article: 'Matryoshka doll', tint: 'sky', axis: 'x', view: [14, 12],
    summary: 'A doll in a doll in a doll in a doll. Only the last one is solid.',
    what: 'A set of wooden dolls of decreasing size, placed one inside another.',
    parts: [
      p('Largest doll', 'red', 'The only one you see until you twist it open.', doll(1.15, 'red', 'yellow')),
      p('Second doll', 'blue', 'Fits inside the first, and hides the next.', doll(0.88, 'blue', 'pink')),
      p('Third doll', 'green', 'Smaller again, with the same shape.', doll(0.64, 'green', 'sky')),
      p('Smallest doll', 'orange', 'The last one. It is solid.', doll(0.42, 'orange', 'white')),
    ],
  },
  {
    slug: 'snow-globe', title: 'Snow globe', category, article: 'Snow globe', tint: 'tomato', axis: 'y', view: [26, 14],
    summary: 'A small winter in a sphere of water. Shake it and it snows.',
    what: 'A clear sphere, traditionally of glass, around a miniature scene. Shaking it stirs up the white flakes in the water.',
    parts: [
      p('Base', 'wood-dark', 'Gives the round globe a flat place to stand.', () => lathe([[0, 0], [1.0, 0], [1.02, 0.14], [0.85, 0.3], [0.8, 0.5], [0, 0.5]])),
      p('Ground', 'white', 'The snow the scene stands on.', () => lathe([[0, 0.5], [0.74, 0.5], [0.8, 0.62], [0.4, 0.74], [0, 0.78]])),
      p('Scene', 'green', 'A tiny model that never melts.', () => group(rod([-0.2, 0.7, 0], [-0.2, 0.95, 0], 0.05, 'wood-dark'), ...[0, 1, 2].map((i) => at(disc(0.36 - i * 0.09, 0, 0.36, undefined, 0.02), -0.2, 0.9 + i * 0.22, 0)), at(ball(0.05, 'yellow'), -0.2, 1.72, 0), box(0.36, 0.3, 0.34, 0.36, 0.88, 0.1, 'red', 0.02), turn(board(poly([[0.12, 1.02], [0.6, 1.02], [0.36, 1.28]]), -0.1, 0.3, 'white'), 0), box(0.09, 0.16, 0.02, 0.36, 0.82, 0.28, 'yellow', 0.01))),
      p('Snow', 'white', 'White flakes that take their time to fall.', () => many(46, (i) => { const a = chance(i) * 6.28; const y = 0.85 + chance(i + 90) * 1.35; const r = Math.sqrt(Math.max(0, 0.86 - (y - 1.4) ** 2)) * (0.35 + 0.6 * chance(i + 40)); return at(ball(0.03), r * Math.cos(a), y, r * Math.sin(a)); })),
      p('Globe', 'glass', 'Holds the water, and makes the scene look bigger than it is.', () => lathe([...soft([[0.72, 0.62], [1.0, 1.2], [0.96, 1.75], [0.6, 2.25], [0, 2.42]]), ...soft([[0, 2.38], [0.57, 2.21], [0.92, 1.73], [0.96, 1.2], [0.68, 0.62]])])),
    ],
  },
  {
    slug: 'rubiks-cube', title: 'Rubik\'s Cube', category, article: 'Rubik\'s Cube', tint: 'cream', axis: 'x', view: [30, 24],
    summary: 'It is not made of small cubes. It is a cross with loose pieces hooked around it.',
    what: 'A combination puzzle in three dimensions, invented in 1974 by the Hungarian sculptor and professor of architecture Ernő Rubik.',
    parts: [
      p('Core', 'white', 'Three crossed axles. It never moves, whatever you do to the outside.', () => group(at(ball(0.2), 0, 0, 0), ...([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).map(([x, y, z]) => rod([-0.6 * x, -0.6 * y, -0.6 * z], [0.6 * x, 0.6 * y, 0.6 * z], 0.09)))),
      p('Centres', 'black', 'Fixed to the core, so each one names the colour of its side.', cubies(1), { count: 6 }),
      p('Edges', 'black', 'Two colours each. They sit between the corners.', cubies(2), { count: 12 }),
      p('Corners', 'black', 'Three colours each. They always stay corners.', cubies(3), { count: 8 }),
    ],
  },
  {
    slug: 'yo-yo', title: 'Yo-yo', category, article: 'Yo-yo', tint: 'pink', axis: 'x', view: [40, 16],
    summary: 'Two discs and an axle that climb their own string.',
    what: 'A toy made of two disks joined by an axle, with a string looped around it like thread on a spool.',
    parts: [
      p('Left disc', 'red', 'Its weight, spread to the rim, keeps the yo-yo spinning.', () => lying(group(lathe([[0, -0.32], [0.3, -0.32], [0.5, -0.5], [0.95, -0.5], [1.12, -0.36], [1.05, -0.12], [0.4, -0.07], [0, -0.07]]), disc(0.3, -0.36, -0.3, 'yellow')))),
      p('Axle', 'steel', 'Joins the discs. The string turns around it.', () => lying(disc(0.1, -0.3, 0.3))),
      p('String', 'cream', 'Unwinds on the way down and winds itself up again on the way back.', () => group(lying(group(...[-0.04, 0, 0.04].map((y) => ring(0.24, 0.028, y)))), wire([[0, 0.25, 0], [0.02, 0.9, 0], [0, 1.6, 0], [0.05, 2.0, 0]], 0.022), at(turn(ring(0.16, 0.022), H, 0, 0), 0.05, 2.16, 0))),
      p('Right disc', 'red', 'Mirrors the left one, so that the pair spins without wobbling.', () => lying(group(lathe([[0, 0.07], [0.4, 0.07], [1.05, 0.12], [1.12, 0.36], [0.95, 0.5], [0.5, 0.5], [0.3, 0.32], [0, 0.32]]), disc(0.3, 0.3, 0.36, 'yellow')))),
    ],
  },
  {
    slug: 'padlock', title: 'Padlock', category: 'Mechanical Engineering', article: 'Padlock', tint: 'cobalt', axis: 'y', view: [28, 16],
    summary: 'A steel loop that a small cylinder agrees to let go of.',
    what: 'A lock you can carry. Its shackle passes through an opening, such as a chain link, to prevent use or theft.',
    parts: [
      p('Key', 'steel', 'Its cut edge lifts the pins to the one height that lets the cylinder turn.', () => group(board(holed(circle(0.34, 0, -2.0), circle(0.1, 0, -2.1)), -0.03, 0.03), board(poly([[-0.09, -1.7], [0.09, -1.7], [0.09, -1.35], [0.04, -1.25], [0.1, -1.15], [0.05, -1.05], [0.09, -0.95], [0, -0.75], [-0.09, -0.85]]), -0.03, 0.03))),
      p('Cylinder', 'golden', 'Turns with the right key and drags the locking balls free.', () => group(disc(0.24, -1.02, -0.1), disc(0.3, -1.04, -0.98), box(0.05, 0.02, 0.2, 0, -1.05, 0, 'black'))),
      p('Body', 'yellow', 'A solid block, drilled for the cylinder and the shackle.', () => board(panel(1.7, 1.4, 0.2, 0, -0.3), -0.36, 0.36, 'golden', 0.06)),
      p('Locking balls', 'steel', 'Sit in the notches of the shackle until the key moves them.', () => group(at(ball(0.13), -0.32, 0.12, 0), at(ball(0.13), 0.32, 0.12, 0)), { count: 2 }),
      p('Shackle', 'steel', 'The loop that goes through the chain. Hard to cut, and notched at the foot.', () => wire([[-0.55, 0.0, 0], [-0.55, 0.9, 0], [-0.4, 1.35, 0], [0, 1.55, 0], [0.4, 1.35, 0], [0.55, 0.9, 0], [0.55, 0.0, 0]], 0.13)),
    ],
  },
  {
    slug: 'gift', title: 'Gift', category, article: 'Gift wrapping', tint: 'sun', axis: 'y', view: [32, 24],
    summary: 'A thing inside a box, inside paper, inside a bow. Half the present is the way in.',
    what: 'A present enclosed in some kind of material, such as wrapping paper, a box or a bag, and often tied with ribbon and a bow.',
    parts: [
      p('Box', 'pink', 'Keeps the shape of the present a secret.', () => group(tub(1.8, 1.8, 1.35, 0.06, 0.05), ...[0, H].map((a) => turn(box(0.3, 1.32, 1.83, 0, 0.67, 0, 'red', 0.01), 0, a, 0)))),
      p('Tissue paper', 'white', 'Fills the space and stops the present rattling.', () => many(40, (i) => at(turn(box(0.42, 0.02, 0.3, 0, 0, 0, undefined, 0.008), chance(i) * 3, chance(i + 7) * 3, chance(i + 19) * 3), -0.6 + chance(i + 31) * 1.2, 0.2 + chance(i + 3) * 0.35, -0.6 + chance(i + 57) * 1.2))),
      p('Present', 'yellow', 'A rubber duck. It is always a rubber duck.', () => group(at(ball(0.42, undefined, 1.2, 0.8, 0.95), 0, 0.72, 0), at(ball(0.27), 0.3, 1.12, 0), at(ball(0.12, 'orange', 1.4, 0.45, 1), 0.57, 1.08, 0), ...[-1, 1].map((z) => at(ball(0.04, 'black'), 0.46, 1.2, 0.17 * z)), at(turn(ball(0.2, undefined, 1, 0.6, 0.6), 0, 0, 0.7), -0.48, 0.92, 0))),
      p('Lid', 'pink', 'Lifts off in one go.', () => group(at(turn(tub(1.94, 1.94, 0.38, 0.06, 0.05), Math.PI, 0, 0), 0, 1.72, 0), ...[0, H].map((a) => turn(box(0.3, 0.4, 1.98, 0, 1.54, 0, 'red', 0.01), 0, a, 0)))),
      p('Bow', 'red', 'Ties it shut, and says it is for you.', () => group(...[0, 1, 2, 3, 4, 5].map((i) => turn(group(at(turn(ring(0.3, 0.05, 0, 'red', 2.6), 0.2, 0, 0.5), 0.36, 1.98, 0)), 0, i * 1.047, 0)), at(ball(0.16), 0, 1.98, 0))),
    ],
  },
  {
    slug: 'soap-dispenser', title: 'Soap dispenser', category, article: 'Soap dispenser', tint: 'sky', axis: 'y', view: [30, 14],
    summary: 'A one-way pump that you work with the heel of your hand.',
    what: 'A device that gives out a small amount of soap, liquid or foam, when you press it or trigger it.',
    parts: [
      p('Bottle', 'glass', 'Holds the soap and shows how much is left.', () => lathe([[0, 0], [0.72, 0], [0.78, 0.08], [0.78, 1.45], [0.6, 1.72], [0.3, 1.82], [0.3, 1.98], [0.25, 1.98], [0.25, 1.78], [0.56, 1.67], [0.73, 1.43], [0.73, 0.06], [0, 0.06]])),
      p('Soap', 'pink', 'Thick enough to stay in the palm.', () => disc(0.71, 0.08, 1.1)),
      p('Dip tube', 'white', 'Reaches the bottom, so that the last of the soap still comes up.', () => pipe(0.06, 0.035, 0.12, 1.75)),
      p('Valve ball', 'steel', 'Lets soap up but not back down.', () => at(ball(0.07), 0, 1.72, 0)),
      p('Spring', 'steel', 'Pushes the head up again, which draws in the next dose.', () => coil(0.12, 1.75, 2.2, 5, 0.018)),
      p('Collar', 'black', 'Screws the pump to the bottle.', () => group(pipe(0.36, 0.15, 1.88, 2.14), around(20, () => box(0.03, 0.22, 0.03, 0.36, 2.0, 0)), pipe(0.17, 0.12, 2.1, 2.25))),
      p('Head', 'black', 'Press here. The soap leaves through the spout.', () => group(disc(0.09, 2.2, 2.5), box(0.5, 0.16, 0.36, 0.0, 2.56, 0, undefined, 0.07), wire([[0.1, 2.56, 0], [0.6, 2.57, 0], [0.85, 2.5, 0], [0.9, 2.38, 0]], 0.065))),
    ],
  },
  {
    slug: 'watch', title: 'Watch', category: 'Mechanical Engineering', article: 'Watch', tint: 'leaf', axis: 'y', view: [28, 36],
    summary: 'A clock that has to keep time on something that never stops moving.',
    what: 'A timepiece made to be worn or carried. It is built to keep a steady movement in spite of the motion of its wearer.',
    motion: {
      title: 'Tell the time',
      text: 'The thin hand goes round 60 times while the minute hand goes round once. The hour hand is 12 times slower again. They are drawn faster than life here.',
      move: (part, t) => {
        const [hours, minutes, seconds] = part('hands').children;
        const angle = -t * 1.2;
        spin(seconds, Y, angle);
        spin(minutes, Y, angle / 60);
        spin(hours, Y, angle / 720);
        return 'One turn of the thin hand is one minute.';
      },
    },
    parts: [
      p('Case back', 'steel', 'Closes the case and rests on the wrist.', () => disc(0.86, -0.06, 0.02, undefined, 0.9)),
      p('Movement', 'golden', 'The machine that counts time.', () => group(disc(0.78, 0.03, 0.1), ...([[0.3, 0.2, 0.26], [-0.32, 0.12, 0.32], [0.05, -0.38, 0.24], [-0.38, -0.38, 0.17]] as const).map(([x, z, r], i) => at(group(plate(ngon(24, r), 0.1, 0.16, i % 2 ? 'copper' : 'steel'), at(ball(0.045, 'red'), 0, 0.17, 0)), x, 0, z)))),
      p('Case and strap', 'black', 'Protects the movement and holds it on the wrist.', () => group(pipe(1.0, 0.88, -0.04, 0.34, 'steel'), ...[-1, 1].map((z) => at(plate(panel(0.95, 1.7, 0.16), 0, 0.09, 'black', 0.02), 0, 0.03, 1.72 * z)), ...[0, 1, 2, 3].map((i) => at(disc(0.05, 0.12, 0.135, 'white'), 0, 0, 1.6 + i * 0.22)), at(turn(disc(0.11, 0, 0.2, 'steel'), 0, 0, -H), 0.98, 0.15, 0)), { to: [0, 0.75, 0] }),
      p('Dial', 'white', 'The face, with a mark for every hour.', () => group(disc(0.87, 0.18, 0.22), around(12, () => box(0.14, 0.015, 0.045, 0.72, 0.226, 0, 'black', 0.005)))),
      p('Hands', 'black', 'The short one counts hours, the long one minutes and the thin one seconds.', () => group(turn(group(box(0.42, 0.02, 0.07, 0.17, 0.25, 0)), 0, 2.6, 0), turn(group(box(0.66, 0.02, 0.05, 0.27, 0.275, 0)), 0, 0.5, 0), turn(group(box(0.8, 0.012, 0.02, 0.28, 0.3, 0, 'red', 0.005)), 0, -1.2, 0), at(disc(0.05, 0.24, 0.32, 'red'), 0, 0, 0)), { count: 3 }),
      p('Crystal', 'glass', 'A clear cover that keeps out dust and water.', () => lathe([[0, 0.33], [0.88, 0.33], [0.88, 0.37], [0.5, 0.43], [0, 0.45]])),
    ],
  },
] satisfies Thing[];
