import * as THREE from 'three';
import {
  around, at, ball, block, board, box, chance, circle, coil, disc, facing, group, holed, lathe,
  lying, many, ngon, OPEN, type Point, part as p, panel, pipe, plate, poly, ring, rod, soft, spin,
  type Thing, turn, wire, X, Y, Z,
} from './kit';

const category = 'Architecture';
const works = 'Infrastructure';
const H = Math.PI / 2;
/** A wall of blocks in running bond, `w` wide and `rows` high, standing at depth z. */
const bricks = (w: number, rows: number, z: number, bw: number, bh: number, bd: number) => {
  const n = Math.round(w / bw);
  return many(rows * n, (i) => {
    const row = Math.floor(i / n);
    const x = ((i % n) - (n - 1) / 2) * bw + (row % 2 ? 0.25 : -0.25) * bw;
    return at(block(bw - 0.03, bh - 0.03, bd, 0.012), x, (row + 0.5) * bh, z);
  });
};
/** The five-sided nut that needs a special spanner. */
const nut = (r: number, h: number, finish?: 'yellow') => plate(ngon(5, r), 0, h, finish);

export default [
  {
    slug: 'lighthouse', title: 'Lighthouse', category, article: 'Lighthouse', tint: 'sky', axis: 'y', view: [28, 8],
    summary: 'One lamp, one good lens, and a long way for the light to travel.',
    what: 'A tower that sends out light from lamps and lenses, to guide ships at sea and to mark dangerous coasts and rocks.',
    parts: [
      p('Rock', 'rock', 'Solid ground for a tall building in the wind.', () => { const m = ball(1.05, undefined, 1, 0.38, 0.9); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) { const k = 1 + 0.09 * Math.sin(v.getX(i) * 9) * Math.cos(v.getZ(i) * 8); v.setXYZ(i, v.getX(i) * k, Math.max(v.getY(i) * k, -0.1), v.getZ(i) * k); } m.geometry.computeVertexNormals(); return at(m, 0, -1.75, 0); }),
      p('Stairs', 'wood', 'The way up, winding round inside.', () => group(disc(0.05, -1.45, 0.85), many(34, (i) => at(turn(block(0.32, 0.04, 0.13, 0.008), 0, i * 0.42, 0), 0.18 * Math.cos(i * 0.42), -1.38 + i * 0.066, -0.18 * Math.sin(i * 0.42)))), { count: 34 }),
      p('Tower', 'white', 'Lifts the light, so that it can be seen from further away. It is drawn cut open here.', () => { const r = (y: number) => 0.66 - (y + 1.45) * 0.105; return group(...Array.from({ length: 5 }, (_, i) => { const a = -1.45 + i * 0.47; const b = a + 0.47; return lathe([[r(a) - 0.09, a], [r(a), a], [r(b), b], [r(b) - 0.09, b]], i % 2 ? 'red' : undefined, OPEN); })); }, { to: [1.5, 0.9, 0] }),
      p('Gallery', 'black', 'A balcony, for cleaning the windows.', () => group(disc(0.62, 0.92, 1.0), ring(0.59, 0.014, 1.16), ring(0.59, 0.014, 1.27), around(16, () => rod([0.59, 1, 0], [0.59, 1.27, 0], 0.011)))),
      p('Lamp', 'yellow', 'The source of the light.', () => group(disc(0.07, 1.0, 1.15, 'grey'), at(ball(0.1), 0, 1.25, 0))),
      p('Lens', 'plastic-tube', 'Rings of glass that gather the light into a beam.', () => group(...[0.31, 0.35, 0.37, 0.35, 0.31].map((r, i) => lathe([[r - 0.06, 1.06 + i * 0.1], [r, 1.07 + i * 0.1], [r - 0.02, 1.14 + i * 0.1], [r - 0.06, 1.14 + i * 0.1]], 'sky')))),
      p('Lantern room', 'red', 'Windows all round, and a roof to keep the storm out.', () => group(around(8, () => rod([0.45, 1.0, 0], [0.45, 1.65, 0], 0.022)), pipe(0.48, 0.42, 1.0, 1.05), pipe(0.48, 0.42, 1.62, 1.68), lathe([[0, 2.05], [0.18, 1.93], [0.54, 1.68], [0, 1.68]]), at(ball(0.06), 0, 2.09, 0))),
    ],
  },
  {
    slug: 'wind-turbine', title: 'Wind turbine', category: works, article: 'Wind turbine', tint: 'mint', axis: 'x', view: [-34, 12],
    summary: 'A fan, run backwards. The wind turns it, and it makes the electricity.',
    what: 'A device that turns the energy of moving air into electrical energy. Large ones often stand together in wind farms.',
    motion: {
      title: 'Turn',
      show: ['blades', 'hub', 'main-shaft', 'gearbox', 'generator', 'yaw-drive', 'tower'],
      text: 'The wind pushes the blades round, and they turn the main shaft. The gearbox makes the slow turn fast enough for the generator.',
      move: (part, t) => {
        for (const id of ['blades', 'hub', 'main-shaft']) spin(part(id), X, t);
        return 'Blades, hub and main shaft turn as one.';
      },
    },
    parts: [
      p('Blades', 'white', 'Long wings. Air flowing over them pulls them round.', () => at(lying(around(3, () => { const m = plate(poly([[0.12, -0.07], [0.35, -0.16], [2.0, -0.035], [2.05, 0], [0.35, 0.09], [0.12, 0.07]]), -0.02, 0.02, undefined, 0.012); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) { const t = 0.5 - v.getX(i) * 0.22; const [y, z] = [v.getY(i), v.getZ(i)]; v.setY(i, y * Math.cos(t) - z * Math.sin(t)); v.setZ(i, y * Math.sin(t) + z * Math.cos(t)); } m.geometry.computeVertexNormals(); return m; })), -0.95, 1.2, 0), { count: 3 }),
      p('Hub', 'red', 'Holds the blades, and turns them to suit the wind.', () => at(lying(group(lathe([[0, -0.32], [0.12, -0.27], [0.19, -0.1], [0.19, 0.12], [0, 0.12]]))), -0.92, 1.2, 0)),
      p('Main shaft', 'steel', 'Carries the slow, strong turning into the housing.', () => at(lying(group(disc(0.06, -0.12, 0.32), disc(0.13, 0.05, 0.13))), -0.7, 1.2, 0)),
      p('Gearbox', 'orange', 'Turns slow rotation into fast rotation.', () => at(lying(group(disc(0.19, -0.13, 0.08), disc(0.14, 0.08, 0.2), pipe(0.215, 0.18, -0.08, -0.03))), -0.22, 1.2, 0)),
      p('Generator', 'green', 'Makes the electricity.', () => group(at(lying(group(disc(0.17, -0.17, 0.2), disc(0.04, -0.3, -0.15, 'steel'), around(18, () => box(0.03, 0.32, 0.015, 0.175, 0.01, 0, undefined, 0.004)))), 0.3, 1.2, 0))),
      p('Nacelle', 'white', 'The housing at the top. It is drawn without its near side.', () => group(box(1.32, 0.04, 0.56, -0.05, 0.94, 0), box(1.32, 0.52, 0.04, -0.05, 1.18, -0.28), box(1.32, 0.04, 0.56, -0.05, 1.46, 0), box(0.04, 0.52, 0.56, 0.6, 1.18, 0), rod([0.45, 1.46, 0], [0.45, 1.66, 0], 0.012, 'grey'), box(0.16, 0.04, 0.04, 0.45, 1.67, 0, 'red', 0.01)), { to: [0.5, 0.85, 0] }),
      p('Yaw drive', 'steel', 'Turns the whole top to face the wind.', () => group(pipe(0.24, 0.16, 0.84, 0.92), around(28, () => box(0.03, 0.08, 0.025, 0.25, 0.88, 0, undefined, 0.004))), { to: [0, -0.35, 0] }),
      p('Tower', 'white', 'Lifts the blades up to where the wind is stronger and steadier.', () => group(disc(0.27, -1.7, 0.83, undefined, 0.17), disc(0.5, -1.8, -1.7, 'concrete')), { to: [0, -0.9, 0] }),
    ],
  },
  {
    slug: 'windmill', title: 'Windmill', category, article: 'Windmill', tint: 'sun', axis: 'y', view: [38, 12],
    summary: 'The wind does the lifting, and two heavy stones do the rest.',
    what: 'A machine driven by the wind, which pushes on sails to grind grain. Windmills have been common in northern Europe since the late Middle Ages.',
    motion: {
      title: 'Grind',
      show: ['sails', 'wind-shaft', 'upright-shaft', 'millstones', 'flour-sack'],
      text: 'The sails turn the wind shaft. Its big wheel meets a smaller one on the upright shaft, so the turn is led down to the stones. Only the top stone moves.',
      move: (part, t) => {
        const sails = t * 0.9;
        spin(part('sails'), Z, sails);
        spin(part('wind-shaft'), Z, sails, [0, 1.2, 0]);
        // 16 pegs drive 12.
        spin(part('upright-shaft'), Y, (sails * 16) / 12);
        spin(part('millstones').children[1], Y, (sails * 16) / 12);
        return 'Three turns of the sails turn the top stone four times.';
      },
    },
    parts: [
      p('Flour sack', 'cream', 'Flour runs down a chute to the floor below.', () => at(lathe(soft([[0, -1.4], [0.24, -1.4], [0.27, -1.2], [0.2, -0.95], [0.08, -0.88], [0.14, -0.8], [0, -0.8]])), 0.15, 0, 0.1)),
      p('Millstones', 'stone', 'Grain goes in at the middle and leaves the edge as flour.', () => group(disc(0.4, -0.6, -0.49), pipe(0.4, 0.08, -0.46, -0.33))),
      p('Upright shaft', 'wood-dark', 'Brings the turning down to the stones.', () => group(disc(0.055, -0.33, 0.98), disc(0.2, 0.9, 0.96), around(12, () => rod([0.17, 0.95, 0], [0.17, 1.06, 0], 0.018)))),
      p('Tower', 'brick', 'Thick walls that hold the machinery steady. It is drawn cut open here.', () => { const r = (y: number) => 0.86 - (y + 1.4) * 0.15; return group(lathe([[r(-1.4) - 0.1, -1.4], [r(-1.4), -1.4], [r(0.9), 0.9], [r(0.9) - 0.1, 0.9]], 'white', [H, 2 * Math.PI]), pipe(0.9, 0.76, -1.42, -1.25, undefined, [H, 2 * Math.PI]), at(turn(box(0.03, 0.55, 0.34, 0, 0, 0, 'green'), 0, 0, 0.15), -0.82, -1.0, 0)); }, { to: [1.75, 0.3, -0.3] }),
      p('Wind shaft', 'wood', 'Turned by the sails. A big gear on it meets the upright shaft.', () => group(rod([0, 1.2, -0.35], [0, 1.2, 0.88], 0.06), at(facing(group(pipe(0.24, 0.15, -0.03, 0.03, 'wood-dark'), around(4, () => box(0.18, 0.04, 0.04, 0.1, 0, 0)), around(16, () => rod([0.2, 0.02, 0], [0.2, 0.1, 0], 0.018)))), 0, 1.2, 0.18))),
      p('Cap', 'green', 'The roof. It turns, so that the sails can face the wind.', () => lathe([...soft([[0, 1.95], [0.28, 1.82], [0.5, 1.45], [0.58, 0.96]], 20), [0.52, 0.96], ...soft([[0, 1.87], [0.24, 1.76], [0.44, 1.42], [0.52, 0.98]], 20).reverse()] as Point[], undefined, [H, 2 * Math.PI])),
      p('Sails', 'cream', 'Wooden frames with cloth on them. They catch the wind.', () => at(facing(group(around(4, () => box(1.62, 0.05, 0.07, 0.82, 0, 0, 'wood')), around(4, () => box(1.2, 0.015, 0.3, 1.0, 0.0, 0.18, undefined, 0.005)), around(4, () => box(1.2, 0.03, 0.03, 1.0, 0.0, 0.34, 'wood', 0.005)), ...[0.4, 0.7, 1.0, 1.3, 1.6].map((x) => around(4, () => box(0.025, 0.035, 0.33, x, 0, 0.17, 'wood', 0.005))), disc(0.1, -0.07, 0.07, 'red'))), 0, 1.2, 0.93), { count: 4, to: [-1.1, 0.6, 1.6] }),
    ],
  },
  {
    slug: 'road', title: 'Road', category: works, article: 'Road surface', tint: 'leaf', axis: 'y', view: [34, 24],
    summary: 'You drive on the thin part. The thick part is underneath.',
    what: 'A lasting surface laid over the ground to carry vehicles or people. In the past gravel and cobblestones were common.',
    parts: [
      p('Ground', 'soil', 'The natural earth, levelled and pressed firm.', () => box(3.2, 0.4, 2.2, 0, -0.9, 0)),
      p('Sub-base', 'stone', 'Large broken stone. It spreads the load and lets water out.', () => group(box(3.0, 0.24, 2.0, 0, -0.56, 0, 'grey'), many(150, (i) => at(turn(new THREE.Mesh(new THREE.DodecahedronGeometry(0.09 + chance(i) * 0.05)), i, i * 2), -1.42 + chance(i + 9) * 2.84, -0.45 + chance(i + 40) * 0.05, -0.92 + chance(i + 70) * 1.84)))),
      p('Base', 'sand', 'Finer stone, packed to make a smooth, stiff bed.', () => box(2.8, 0.2, 1.8, 0, -0.24, 0)),
      p('Binder course', 'asphalt', 'Coarse asphalt that ties the layers together.', () => box(2.6, 0.16, 1.62, 0, -0.05, 0)),
      p('Surface course', 'black', 'Fine asphalt. It gives grip and keeps the rain out.', () => box(2.6, 0.09, 1.62, 0, 0.08, 0)),
      p('Markings', 'white', 'Paint with tiny glass beads, which shine back at headlights.', () => group(...[-0.95, -0.3, 0.35, 1.0].map((x) => box(0.4, 0.014, 0.08, x, 0.133, 0, undefined, 0.004)), ...[-1, 1].map((z) => box(2.6, 0.014, 0.05, 0, 0.133, 0.7 * z, 'yellow', 0.004)))),
    ],
  },
  {
    slug: 'double-glazing', title: 'Double glazing', category, article: 'Insulated glazing', tint: 'sky', axis: 'z', view: [-46, 16],
    summary: 'The best part of the window is the nothing in the middle.',
    what: 'Two or more panes of glass with a space between them, which slows the heat passing through that part of a building.',
    parts: (() => {
      const frame = (o: number, i: number, z0: number, z1: number, bevel = 0) => board(holed(panel(1.9 + o, 2.4 + o, 0.05), panel(1.9 + i, 2.4 + i, 0.03)), z0, z1, undefined, bevel);
      const pane = (z: number) => board(panel(1.86, 2.36, 0.03), z, z + 0.05);
      return [
        p('Frame', 'white', 'Holds the unit in the wall.', () => group(frame(0.36, -0.14, -0.42, -0.24, 0.02), frame(0.36, 0.08, -0.24, 0.22, 0.02))),
        p('Inner pane', 'sky', 'Stays warm, since the cold cannot reach it easily.', () => pane(-0.2)),
        p('Spacer', 'aluminium', 'Holds the panes apart. Grains inside it dry the trapped gas.', () => frame(-0.08, -0.2, -0.13, 0.08)),
        p('Seal', 'black', 'Keeps the gas in and the damp out.', () => frame(-0.03, -0.09, -0.14, 0.09)),
        p('Outer pane', 'sky', 'Faces the weather.', () => pane(0.1)),
        p('Bead', 'white', 'A strip that clips in to hold the glass.', () => frame(0.1, -0.14, 0.2, 0.3, 0.015)),
      ];
    })(),
  },
  {
    slug: 'cavity-wall', title: 'Cavity wall', category, article: 'Cavity wall', tint: 'orange', axis: 'z', view: [-48, 18],
    summary: 'Two walls that never quite touch, so the rain cannot cross.',
    what: 'A wall with a gap between its outer face and its inner, usually structural, part. Water that soaks in can drain away.',
    parts: [
      p('Plaster', 'cream', 'The smooth face inside the room.', () => box(2.4, 2.0, 0.06, 0, 1.04, -0.68, undefined, 0.01)),
      p('Inner wall', 'concrete', 'Large blocks that carry the floors and the roof.', () => bricks(2.4, 5, -0.44, 0.8, 0.4, 0.34)),
      p('Insulation', 'pink', 'Slows the heat on its way out.', () => group(...[-0.61, 0.61].map((x) => box(1.19, 2.0, 0.2, x, 1.0, -0.16)))),
      p('Wall ties', 'steel', 'Link the two walls. A twist in each makes the water drip off.', () => group(...[0.4, 1.2, 1.9].flatMap((y, i) => [-0.75, 0.05, 0.8].map((x) => wire([[x + (i % 2) * 0.2, y, -0.45], [x + (i % 2) * 0.2, y, 0], [x + (i % 2) * 0.2, y - 0.05, 0.06], [x + (i % 2) * 0.2, y, 0.12], [x + (i % 2) * 0.2, y, 0.5]], 0.018)))), { count: 9 }),
      p('Outer wall', 'brick', 'Takes the weather. Rain may soak in, but it runs down the gap.', () => bricks(2.4, 9, 0.42, 0.48, 0.2, 0.26)),
    ],
  },
  {
    slug: 'fire-hydrant', title: 'Fire hydrant', category: works, article: 'Fire hydrant', tint: 'tomato', axis: 'y', view: [32, 12],
    summary: 'The valve sits deep underground, where the water cannot freeze.',
    what: 'A point where firefighters can connect to a supply of water. Some stand above the ground, and others are set below it.',
    parts: [
      p('Shoe', 'black', 'Turns the water from the pipe in the street upwards.', () => group(lathe([[0.18, -1.75], [0.3, -1.75], [0.3, -1.35], [0.42, -1.35], [0.42, -1.27], [0.18, -1.27]]), at(lying(group(pipe(0.24, 0.17, -0.75, -0.1), pipe(0.36, 0.17, -0.75, -0.67))), 0, -1.55, 0), disc(0.3, -1.8, -1.74))),
      p('Main valve', 'rubber', 'Shuts off the water deep down, below the frost.', () => group(disc(0.16, -1.22, -1.1, undefined, 0.24), disc(0.18, -1.08, -1.03, 'golden'))),
      p('Stem', 'steel', 'A long rod from the top nut down to the valve.', () => disc(0.045, -1.02, 1.42)),
      p('Lower barrel', 'black', 'Buried under the pavement. It is drawn cut open here.', () => group(pipe(0.3, 0.24, -1.0, -0.2, undefined, OPEN), pipe(0.42, 0.24, -1.0, -0.92, undefined, OPEN), pipe(0.42, 0.24, -0.28, -0.2, undefined, OPEN)), { to: [-1.25, 0.4, 0] }),
      p('Upper barrel', 'red', 'The part you see on the street.', () => group(pipe(0.33, 0.27, -0.16, 1.0, undefined, OPEN), pipe(0.44, 0.27, -0.16, -0.06, undefined, OPEN), pipe(0.4, 0.27, 0.92, 1.0, undefined, OPEN), ...[-H, Math.PI].map((a) => turn(at(lying(pipe(0.17, 0.12, 0.28, 0.48)), 0, 0.55, 0), 0, a, 0))), { to: [1.3, 0.2, 0] }),
      p('Outlet caps', 'yellow', 'Come off so that hoses can be screwed on.', () => group(...[-H, Math.PI].map((a) => turn(at(lying(group(disc(0.21, 0.48, 0.6), at(nut(0.08, 0.1), 0, 0.6, 0))), 0, 0.55, 0), 0, a, 0))), { count: 2, to: [-1.0, 0.75, 0.3] }),
      p('Bonnet', 'red', 'Closes the top and seals the stem.', () => group(lathe([...soft([[0, 1.42], [0.2, 1.36], [0.35, 1.14], [0.37, 1.02]], 20), [0, 1.02]] as Point[]), at(nut(0.08, 0.16, 'yellow'), 0, 1.4, 0), around(8, () => at(disc(0.03, 0, 0.05, 'steel'), 0.36, 1.03, 0)))),
    ],
  },
  {
    slug: 'post-box', title: 'Post box', category: works, article: 'Post box', tint: 'tomato', axis: 'y', view: [28, 12],
    summary: 'A slot, a basket and a locked door. It has worked for a very long time.',
    what: 'A box where the public leave outgoing letters, for the postal service to collect and carry on.',
    parts: [
      p('Base', 'black', 'Stands on the pavement, partly buried.', () => lathe([[0, -1.6], [0.74, -1.6], [0.74, -1.35], [0.68, -1.28], [0, -1.28]])),
      p('Letters', 'cream', 'Wait here for the next collection.', () => group(...Array.from({ length: 9 }, (_, i) => at(turn(group(box(0.52, 0.025, 0.34, 0, 0, 0, i % 3 ? undefined : 'sky', 0.006), box(0.07, 0.028, 0.08, 0.19, 0.001, -0.1, i % 2 ? 'red' : 'blue', 0.004)), 0.08 * chance(i), i * 0.7, 0.1 * chance(i + 5)), 0.05 * Math.sin(i * 3), -1.05 + i * 0.055, 0.05 * Math.cos(i * 2)))), { count: 9 }),
      p('Cage', 'steel', 'Keeps the letters back from the door, and off the damp wall.', () => group(ring(0.48, 0.014, -1.15), ring(0.48, 0.014, -0.7), ring(0.48, 0.014, -0.25), around(18, () => rod([0.48, -1.15, 0], [0.48, -0.25, 0], 0.01)))),
      p('Body', 'red', 'Thick iron, painted to be found easily. It is drawn cut open here.', () => { const m = pipe(0.64, 0.56, -1.26, 0.85, undefined, OPEN); return group(m, at(turn(box(0.5, 0.09, 0.06, 0, 0, 0, 'black', 0.02), 0, -0.6, 0), -0.36, 0.55, 0.535), at(turn(box(0.36, 0.26, 0.03, 0, 0, 0, 'white', 0.02), 0, -0.6, 0), -0.36, 0.2, 0.535)); }, { to: [1.45, 0.55, 0] }),
      p('Door', 'red', 'Opened with a key by the person who collects the post.', () => group(pipe(0.645, 0.57, -1.05, 0.35, undefined, [0.12, H - 0.12]), at(turn(disc(0.05, 0.63, 0.68, 'golden'), H, 0, 0), 0.0, -0.3, 0).rotateZ(-0.8)), { to: [0.4, 0, 1.3] }),
      p('Cap', 'red', 'Throws the rain clear of the slot.', () => group(lathe([[0, 1.2], [0.3, 1.16], [0.62, 1.02], [0.76, 0.96], [0.76, 0.87], [0, 0.87]]))),
    ],
  },
  {
    slug: 'fire-extinguisher', title: 'Fire extinguisher', category: 'Everyday Objects', article: 'Fire extinguisher', tint: 'sun', axis: 'y', view: [28, 10],
    summary: 'Gas at the top, pushing. Everything else waits for the lever.',
    what: 'A handheld device filled with powder, water or carbon dioxide to put out small fires. It is not meant for a fire out of control.',
    parts: [
      p('Agent', 'cream', 'Powder that breaks up the chemical reaction of the fire and coats the fuel.', () => lathe([[0, -1.5], [0.38, -1.5], [0.47, -1.38], [0.47, 0.05], [0, 0.05]], undefined, OPEN), { to: [-1.25, 0.2, 0] }),
      p('Cylinder', 'red', 'Holds the agent under pressure. It is drawn cut open here.', () => { const o: Point[] = [[0.4, -1.6], [0.5, -1.5], [0.54, -1.35], [0.54, 0.3], [0.48, 0.52], [0.32, 0.7], [0.16, 0.78], [0.16, 0.86]]; return group(lathe([...o, ...o.map(([r, y]): Point => [r - 0.05, y + (y < -1.4 ? 0.04 : 0)]).reverse()], undefined, OPEN), pipe(0.545, 0.53, -0.75, -0.1, 'white', OPEN)); }),
      p('Dip tube', 'plastic-ivory', 'Takes the agent from the bottom.', () => disc(0.045, -1.42, 0.85), { to: [1.0, 0.4, 0] }),
      p('Valve', 'golden', 'Opens when the lever goes down.', () => group(disc(0.15, 0.88, 0.96), disc(0.11, 0.96, 1.22), at(lying(disc(0.05, -0.28, 0.2)), 0, 1.08, 0))),
      p('Gauge', 'white', 'Shows if there is still enough pressure.', () => at(facing(group(disc(0.13, 0.1, 0.17, 'black'), disc(0.11, 0.17, 0.18), at(turn(box(0.13, 0.01, 0.02, 0, 0.185, 0, 'red', 0.003), 0, 0.7, 0), 0, 0, 0))), 0, 1.08, 0), { to: [0, 0.45, 0.9] }),
      p('Hose', 'black', 'Points the agent at the base of the fire.', () => group(wire([[-0.26, 1.08, 0], [-0.62, 1.0, 0], [-0.74, 0.5, 0.05], [-0.68, -0.3, 0.1]], 0.05), at(disc(0.11, -0.62, -0.28, undefined, 0.055), -0.68, 0, 0.1)), { to: [-1.6, 0.8, 0.2] }),
      p('Pin', 'steel', 'Stops the lever from moving until you pull it out.', () => group(rod([0.12, 1.3, -0.2], [0.12, 1.3, 0.2], 0.018), at(turn(ring(0.08, 0.014), H, H, 0), 0.12, 1.3, 0.28)), { to: [0.9, 0.75, 0.4] }),
      p('Lever', 'black', 'Squeeze the two handles together to open the valve.', () => group(turn(box(0.8, 0.045, 0.16, 0.3, 1.2, 0), 0, 0, 0.02), at(turn(box(0.85, 0.045, 0.16, 0.36, 0, 0), 0, 0, 0.28), -0.1, 1.34, 0))),
    ],
  },
  {
    slug: 'solar-panel', title: 'Solar panel', category: 'Electrical Engineering', article: 'Solar panel', tint: 'sun', axis: 'y', view: [34, 30],
    summary: 'No moving parts at all. Light goes in and a current comes out.',
    what: 'A device that uses many solar cells to turn sunlight into electricity. Light excites the electrons in the cells, and they flow as direct current.',
    parts: [
      p('Junction box', 'black', 'Where the cables come out.', () => group(box(0.5, 0.1, 0.32, 0, -0.27, -0.6), ...[-1, 1].map((x) => wire([[0.15 * x, -0.28, -0.6], [0.6 * x, -0.32, -0.7], [0.9 * x, -0.3, -0.3]], 0.025, x > 0 ? 'red' : undefined)))),
      p('Back sheet', 'white', 'Seals the back against water.', () => box(2.9, 0.03, 1.9, 0, -0.18, 0, undefined, 0.01)),
      p('Lower film', 'cream', 'A soft plastic that holds the cells still.', () => box(2.86, 0.03, 1.86, 0, -0.12, 0, undefined, 0.01)),
      p('Cells', 'blue', 'Thin slices of silicon. Each makes a small voltage.', () => group(many(40, (i) => at(block(0.33, 0.02, 0.33, 0.01), -1.24 + (i % 8) * 0.354, -0.06, -0.71 + Math.floor(i / 8) * 0.354)), ...[-1, 1].map((s) => many(5, (i) => box(2.8, 0.006, 0.014, 0, -0.045, -0.71 + i * 0.354 + 0.07 * s, 'aluminium', 0.002)))), { count: 40 }),
      p('Upper film', 'cream', 'The same plastic, clear once it has been heated.', () => plate(holed(panel(2.86, 1.86, 0.02), panel(2.74, 1.74, 0.02)), -0.02, 0.01)),
      p('Glass', 'plastic-tube', 'Strong enough for hail, and clear enough for the light.', () => box(2.9, 0.05, 1.9, 0, 0.06, 0, undefined, 0.01)),
      p('Frame', 'aluminium', 'Stiffens the edges and bolts to the roof.', () => group(plate(holed(panel(3.06, 2.06, 0.02), panel(2.92, 1.92, 0.02)), -0.24, 0.1), plate(holed(panel(3.06, 2.06, 0.02), panel(2.8, 1.8, 0.02)), 0.1, 0.13))),
    ],
  },
  {
    slug: 'tent', title: 'Tent', category: 'Everyday Objects', article: 'Tent', tint: 'orange', axis: 'y', view: [36, 18],
    summary: 'Two bent poles, trying to straighten and held back by cloth.',
    what: 'A shelter made of fabric over a frame of poles. Small ones may stand by themselves, while large ones are held by ropes and pegs.',
    parts: (() => {
      const dome = (r: number, open: boolean) => { const g = new THREE.SphereGeometry(r, 56, 24, open ? 0.62 : 0, open ? Math.PI * 2 - 1.24 : Math.PI * 2, 0, H); const v = g.getAttribute('position'); for (let i = 0; i < v.count; i++) { const [x, z] = [v.getX(i), v.getZ(i)]; const a = Math.atan2(z, x); const k = 1 - 0.13 * Math.cos(2 * a) ** 2; v.setXYZ(i, x * k, v.getY(i) * 0.78, z * k); } g.computeVertexNormals(); const m = new THREE.Mesh(g); return m; };
      const both = (m: THREE.Mesh, r: number) => { const inner = dome(r, true); const g = inner.geometry; const idx = g.getIndex() as THREE.BufferAttribute; const a = Array.from(idx.array); for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; g.setIndex(a); g.computeVertexNormals(); return group(m, turn(inner, 0, m.rotation.y, 0)); };
      const shell = (r: number) => { const m = dome(r, true); m.rotation.y = H; return both(m, r - 0.015); };
      return [
        p('Pegs', 'steel', 'Fix the corners to the ground.', () => group(...[0, 1, 2, 3].map((i) => { const a = i * H + 0.785; const [x, z] = [Math.cos(a), Math.sin(a)]; return group(rod([1.62 * x, 0.06, 1.62 * z], [1.5 * x, -0.32, 1.5 * z], 0.022), rod([1.62 * x, 0.06, 1.62 * z], [1.54 * x, 0.06, 1.54 * z], 0.022)); })), { count: 4 }),
        p('Groundsheet', 'blue', 'Waterproof floor, to keep the damp out.', () => plate(panel(2.02, 2.02, 0.12), -0.02, 0.03)),
        p('Sleeping bag', 'golden', 'Traps the warm air around you.', () => group(at(ball(0.3, 'red', 0.95, 0.42, 2.4), 0.1, 0.13, 0.0), box(0.42, 0.1, 0.26, 0.1, 0.16, -0.72, 'white')), { to: [1.9, 0, 0.3] }),
        p('Inner tent', 'yellow', 'Lets your breath pass out, and keeps the insects away.', () => shell(1.34)),
        p('Poles', 'aluminium', 'Bend into arches and pull the cloth tight.', () => group(...[0.785, -0.785].map((a) => wire(Array.from({ length: 17 }, (_, i): [number, number, number] => { const t = (i / 16) * Math.PI; return [1.42 * Math.cos(t) * Math.cos(a), 1.09 * Math.sin(t) + 0.02, 1.42 * Math.cos(t) * Math.sin(a)]; }), 0.024))), { count: 2 }),
        p('Flysheet', 'orange', 'The waterproof roof. The gap below it keeps the inside dry.', () => shell(1.5)),
      ];
    })(),
  },
  {
    slug: 'igloo', title: 'Igloo', category, article: 'Igloo', tint: 'cobalt', axis: 'y', view: [40, 20],
    summary: 'Snow is mostly trapped air, which is what makes it warm.',
    what: 'A shelter built of suitable snow, also known as a snow house. It was traditionally used only by some of the Inuit.',
    parts: (() => {
      const row = (r0: number, r1: number, k: number, arc: readonly [number, number]) => { const n = Math.max(4, Math.round((13 - k * 1.8) * (arc[1] - arc[0]) / (2 * Math.PI))); const a0 = (k * H) / 5.4; const a1 = ((k + 1) * H) / 5.4 - 0.025; const step = (arc[1] - arc[0]) / n; return Array.from({ length: n }, (_, i) => lathe([[r0 * Math.cos(a0), r0 * Math.sin(a0)], [r1 * Math.cos(a0), r1 * Math.sin(a0)], [r1 * Math.cos(a1), r1 * Math.sin(a1)], [r0 * Math.cos(a1), r0 * Math.sin(a1)]], undefined, [arc[0] + i * step + 0.02, arc[0] + (i + 1) * step - 0.012], 40)); };
      return [
        p('Snow floor', 'white', 'Cold air sinks to the lowest part, by the door.', () => disc(1.75, -0.16, -0.02)),
        p('Sleeping platform', 'cream', 'A raised bench, up where the air is warmer.', () => group(turn(pipe(1.1, 0.02, 0.0, 0.24, 'white', [Math.PI * 0.95, Math.PI * 1.95]), 0, 0, 0), at(turn(box(1.2, 0.06, 0.56, 0, 0, 0), 0, 0, 0), -0.1, 0.28, -0.5), at(turn(box(0.9, 0.05, 0.5, 0, 0, 0, 'leather'), 0, 0.1, 0), -0.2, 0.33, -0.5))),
        p('Lamp', 'orange', 'A small flame is enough to warm the room.', () => at(group(disc(0.14, 0, 0.07, 'stone', 0.2), lathe([[0, 0.07], [0.06, 0.11], [0.03, 0.22], [0, 0.3]])), 0.15, 0, 0.3)),
        p('Tunnel', 'white', 'The way in. It keeps the wind from the room.', () => group(...[0, 1, 2].map((i) => at(facing(turn(pipe(0.5, 0.36, 1.12 + i * 0.27, 1.37 + i * 0.27, undefined, [Math.PI, Math.PI * 2]), 0, 0, 0)), 0, 0, 0))), { count: 3, to: [0, 0, 1.0] }),
        p('Snow blocks', 'white', 'Cut from firm snow and stacked in a spiral. A quarter is left out here.', () => group(...[0, 1, 2, 3].flatMap((k) => row(1.18, 1.36, k, [H + (k < 2 ? 0.42 : 0), 2 * Math.PI]))), { count: 30 }),
        p('Top block', 'white', 'Cut to fit the last gap. It locks the dome together.', () => lathe([[0, 1.18], [0.48, 1.08], [0.55, 1.23], [0, 1.36]])),
      ];
    })(),
  },
  {
    slug: 'beehive', title: 'Beehive', category: 'Biology and Anatomy', article: 'Beehive', tint: 'sun', axis: 'y', view: [32, 14],
    summary: 'A block of flats that comes apart, so the keeper need not break it.',
    what: 'An enclosed structure in which honey bees raise their young and make honey through the year.',
    parts: (() => {
      const crate = (y0: number, y1: number, finish?: 'white' | 'sky') => group(plate(holed(panel(1.5, 1.2, 0.03), panel(1.36, 1.06, 0.02)), y0, y1, finish), ...[-1, 1].map((x) => box(0.05, 0.05, 0.36, 0.76 * x, (y0 + y1) / 2 + 0.06, 0, 'wood')));
      const frames = (n: number, y: number, h: number, f: 'yellow' | 'golden') => group(...Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * (1.24 / n); return group(at(turn(board(holed(panel(1.0, h, 0.02), panel(0.92, h - 0.08, 0.02)), -0.03, 0.03, 'wood'), 0, H, 0), x, y, 0), box(0.045, h - 0.08, 0.92, x, y, 0, f, 0.01)); }));
      return [
        p('Stand', 'wood', 'Lifts the hive off the wet ground.', () => group(...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.12, 0.4, 0.12, 0.6 * x, -1.5, 0.45 * z))), box(1.5, 0.08, 1.3, 0, -1.28, 0), at(turn(box(0.8, 0.04, 0.34, 0, 0, 0), 0.4, 0, 0), 0, -1.3, 0.78))),
        p('Brood frames', 'golden', 'Combs where the queen lays and the young grow up.', () => frames(8, -0.76, 0.72, 'golden'), { count: 8 }),
        p('Brood box', 'sky', 'The home of the colony. A slot at the bottom is the door.', () => group(crate(-1.16, -0.36, 'sky'), box(0.6, 0.06, 0.02, 0, -1.1, 0.6, 'black', 0.005))),
        p('Queen excluder', 'steel', 'A grid. Workers fit through it, and the larger queen does not.', () => group(plate(holed(panel(1.48, 1.18, 0.02), panel(1.38, 1.08, 0.02)), -0.34, -0.31), many(26, (i) => rod([-0.66 + i * 0.053, -0.325, -0.55], [-0.66 + i * 0.053, -0.325, 0.55], 0.008)))),
        p('Honey frames', 'yellow', 'Combs with only honey in them.', () => frames(8, 0.02, 0.5, 'yellow'), { count: 8 }),
        p('Honey box', 'white', 'Added in summer, and lifted off to take the honey.', () => crate(-0.28, 0.3, 'white')),
        p('Roof', 'aluminium', 'Keeps the rain out.', () => group(box(1.62, 0.2, 1.32, 0, 0.44, 0, undefined, 0.02))),
      ];
    })(),
  },
  {
    slug: 'well', title: 'Well', category: works, article: 'Well', tint: 'mint', axis: 'y', view: [30, 14],
    summary: 'Dig far enough, and the ground has been holding water all along.',
    what: 'A hole made in the earth by digging, driving or drilling, usually to reach the water under the ground.',
    parts: [
      p('Ground', 'soil', 'Loose layers above, and wet ones below.', () => group(pipe(1.3, 0.62, -1.9, -1.2, 'sand', OPEN), pipe(1.3, 0.62, -1.2, -0.25, undefined, OPEN), pipe(1.3, 0.62, -0.25, -0.12, 'leaf', OPEN)), { to: [-0.3, 0, 0] }),
      p('Groundwater', 'blue', 'Seeps in and fills the shaft up to its own level.', () => disc(0.48, -1.88, -1.25), { to: [1.8, 0, 0] }),
      p('Lining', 'stone', 'Rings of stone that stop the sides from falling in.', () => group(...Array.from({ length: 8 }, (_, k) => Array.from({ length: 9 }, (_, i) => { const s = (Math.PI * 1.5) / 9; return pipe(0.62, 0.5, -1.88 + k * 0.218, -1.68 + k * 0.218, undefined, [H + i * s + 0.02, H + (i + 1) * s - 0.02]); })).flat()), { to: [1.8, 0.5, 0] }),
      p('Wall', 'brick', 'Keeps people and animals from falling in.', () => group(...[0, 1, 2].map((k) => around(14, () => at(turn(block(0.16, 0.15, 0.27, 0.02), 0, (k % 2) * 0.22, 0), 0.62 * Math.cos((k % 2) * 0.22), -0.03 + k * 0.17, -0.62 * Math.sin((k % 2) * 0.22)))), pipe(0.76, 0.5, 0.41, 0.49, 'stone'))),
      p('Bucket', 'wood', 'Goes down empty and comes up full.', () => group(lathe([[0, 0.5], [0.15, 0.5], [0.2, 0.82], [0.17, 0.82], [0.13, 0.54], [0, 0.54]]), ring(0.185, 0.013, 0.72, 'steel'), wire([[-0.19, 0.8, 0], [-0.12, 0.95, 0], [0, 1.0, 0], [0.12, 0.95, 0], [0.19, 0.8, 0]], 0.012, 'steel'), rod([0, 1.0, 0], [0, 1.24, 0], 0.014, 'cardboard')), { to: [1.3, 0.35, 0.4] }),
      p('Windlass', 'golden', 'Turn the handle, and the rope winds up on the drum.', () => at(group(lying(group(disc(0.1, -0.5, 0.5, 'wood'), disc(0.03, -0.8, 0.85, 'steel'), coil(0.11, -0.2, 0.2, 9, 0.02, 'cardboard'))), rod([0.85, 0, 0], [0.85, -0.26, 0.1], 0.025, 'steel'), rod([0.85, -0.26, 0.1], [1.08, -0.26, 0.1], 0.04, 'red')), 0, 1.25, 0)),
      p('Roof', 'red', 'Keeps leaves and rain out of the water.', () => group(...[-1, 1].map((x) => box(0.09, 1.3, 0.09, 0.66 * x, 1.1, 0, 'wood')), ...[-1, 1].map((z) => at(turn(block(1.75, 0.06, 0.75, 0.01), 0.65 * z, 0, 0), 0, 1.86, 0.28 * z)))),
    ],
  },
  {
    slug: 'nest-box', title: 'Nest box', category: 'Biology and Anatomy', article: 'Nest box', tint: 'leaf', axis: 'z', view: [-44, 16],
    summary: 'The size of the hole decides who gets to move in.',
    what: 'A home made by people for animals to nest in. Most are for birds, but some mammals such as bats use them too.',
    parts: [
      p('Back board', 'wood', 'Longer than the box, so that it can be fixed to a tree.', () => group(board(holed(panel(1.0, 2.7, 0.06), circle(0.05, 0, 1.2), circle(0.05, 0, -1.2)), -0.62, -0.52))),
      p('Sides and floor', 'wood-dark', 'Thick wood keeps the chicks warm. Small holes drain the floor.', () => group(...[-1, 1].map((x) => at(turn(board(poly([[-0.5, -0.8], [0.5, -0.8], [0.5, 0.95], [-0.5, 0.62]]), -0.045, 0.045), 0, H, 0), 0.45 * x, 0, 0)), plate(holed(panel(0.8, 0.96, 0.01), circle(0.03, 0.3, 0.35), circle(0.03, -0.3, 0.35)), -0.8, -0.71))),
      p('Nest', 'cardboard', 'Grass, moss and feathers, brought in by the birds.', () => at(group(...Array.from({ length: 16 }, (_, i) => turn(ring(0.24 + 0.08 * chance(i), 0.025, 0.03 + 0.011 * i, i % 3 ? undefined : 'golden'), 0.14 * Math.sin(i * 2), 0, 0.14 * Math.cos(i * 3))), disc(0.24, 0, 0.06)), 0, -0.7, 0)),
      p('Eggs', 'sky', 'The reason for all of it.', () => at(group(...[[0, 0.1], [0.11, -0.05], [-0.11, -0.04]].map(([x, z]) => at(turn(ball(0.085, undefined, 0.8, 1.1, 0.8), 0.6, x * 9, 0), x, 0.16, z))), 0, -0.7, 0), { count: 3, to: [0, 0.7, 0] }),
      p('Front', 'yellow', 'Its round hole lets small birds in, and keeps larger ones out.', () => board(holed(poly([[-0.49, -0.8], [0.49, -0.8], [0.49, 0.6], [-0.49, 0.6]]), circle(0.17, 0, 0.2)), 0.51, 0.6)),
      p('Roof', 'red', 'Slopes forward to shed the rain. It is hinged for cleaning.', () => at(turn(block(1.2, 0.09, 1.4, 0.02), 0.32, 0, 0), 0, 0.88, 0.08), { to: [0, 1.0, 0.2] }),
    ],
  },
] satisfies Thing[];
