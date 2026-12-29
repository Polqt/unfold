import * as THREE from 'three';
import {
  around, at, ball, block, board, box, chance, circle, coil, disc, facing, group, holed, lathe, many, ngon, OPEN, type Point, part as p,panel, 
  pipe, plate, poly, ring, rod, shell, soft, type Thing, turn, wire,
} from './kit';

const category = 'Earth Science';
const space = 'Aerospace';
const TAU = Math.PI * 2;
/** A layer of ground, seen from the side: the shape between two height lines, 1.6 deep. */
const layer = (low: (x: number) => number, high: (x: number) => number) => {
  const xs = Array.from({ length: 33 }, (_, i) => -1.7 + (i / 32) * 3.4);
  return board(poly([...xs.map((x): Point => [x, low(x)]), ...[...xs].reverse().map((x): Point => [x, high(x)])]), -0.8, 0.8);
};
const arch = (h: number) => (x: number) => h + 0.75 * Math.exp(-(x * x) / 0.6);
const flat = (h: number) => () => h;
/** A lumpy ball. */
const lump = (r: number, seed: number, rough = 0.18) => {
  const m = ball(r);
  const g = new THREE.IcosahedronGeometry(1, 12);
  const q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)];
    const k = r * (1 + rough * (Math.sin(3 * x + seed) * Math.cos(2.6 * y - seed) + 0.5 * Math.sin(5.2 * z + 2 * seed + x)));
    q.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  m.geometry = g;
  return m;
};

export default [
  {
    slug: 'geode', title: 'Geode', category, article: 'Geode', tint: 'lilac', axis: 'x', view: [38, 20],
    summary: 'A dull round rock outside, and a cave of crystals inside.',
    what: 'A hollow, roughly round rock in which minerals have collected, often as crystals.',
    parts: [
      p('Rock', 'rock', 'Plain and grey. Nothing outside tells you what is in it.', () => shell(1.4, 1.22)),
      p('Banded layer', 'white', 'Minerals laid down in thin coats by water that seeped in.', () => group(shell(1.21, 1.12), shell(1.115, 1.03, 'pink'))),
      p('Crystals', 'pink', 'Grew inwards, because the only free space was in the middle.', () => many(190, (i) => {
        const y = 1 - (2 * (i + 0.5)) / 190; const a = i * 2.39996; const r = Math.sqrt(1 - y * y); const v = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
        if (v.x > -0.12 && v.z > -0.12) v.set(-Math.abs(v.x) - 0.15, v.y, v.z).normalize();
        const len = 0.24 + 0.2 * chance(i); const c = lathe([[0, 0], [0.085, 0], [0.085, len * 0.6], [0, len]], undefined, undefined, 6);
        c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().negate()); c.position.copy(v.multiplyScalar(1.03)); return c;
      })),
    ],
  },
  {
    slug: 'aquifer', title: 'Aquifer', category, article: 'Aquifer', tint: 'sky', axis: 'y', view: [28, 18],
    summary: 'Not a lake under the ground, but rock and sand with water in every gap.',
    what: 'An underground layer of rock, gravel, sand or silt that holds water and lets it move.',
    parts: [
      p('Tight rock', 'rock', 'Water cannot get through, so it collects on top.', () => layer(flat(-1.4), (x) => -0.95 + 0.08 * Math.sin(x * 2))),
      p('Wet sand', 'blue', 'The aquifer. Water fills the space between the grains.', () => layer((x) => -0.94 + 0.08 * Math.sin(x * 2), (x) => -0.1 + 0.06 * Math.cos(x * 1.8))),
      p('Dry sand', 'sand', 'Rain sinks down through here. Its lower edge is the water table.', () => layer((x) => -0.09 + 0.06 * Math.cos(x * 1.8), (x) => 0.55 + 0.1 * Math.sin(x * 1.3))),
      p('Topsoil', 'green', 'Where the rain starts its journey.', () => layer((x) => 0.56 + 0.1 * Math.sin(x * 1.3), (x) => 0.74 + 0.1 * Math.sin(x * 1.3))),
      p('Well', 'steel', 'Reaches below the water table, so it fills by itself.', () => group(at(pipe(0.1, 0.07, -1.5, 0.45), 0.6, 0.85, 0.9), at(disc(0.07, -1.5, -1.0, 'water'), 0.6, 0.85, 0.9), rod([0.6, 1.3, 0.9], [0.6, 1.55, 0.9], 0.05, 'red'), rod([0.6, 1.5, 0.9], [0.9, 1.4, 0.9], 0.04, 'red')), { to: [0, 0.5, 1.0] }),
    ],
  },
  {
    slug: 'oil-trap', title: 'Oil trap', category, article: 'Anticline', tint: 'sun', axis: 'y', view: [24, 16],
    summary: 'Rock folded into an arch, with oil and gas caught at the top.',
    what: 'An anticline is an arch-shaped fold of rock with the oldest beds at its core. Oil and gas can collect under one.',
    parts: [
      p('Old rock', 'rock', 'The oldest beds are at the core of the fold.', () => layer(flat(-1.5), (x) => arch(-1.2)(x))),
      p('Water', 'blue', 'Fills the pores of the rock below the oil.', () => layer((x) => arch(-1.19)(x), (x) => Math.max(arch(-1.18)(x), Math.min(arch(-0.72)(x), -0.32)))),
      p('Oil', 'black', 'Lighter than water, so it moves up until something stops it.', () => layer((x) => Math.min(arch(-0.72)(x), Math.max(-0.31, arch(-1.17)(x))), (x) => Math.max(Math.min(arch(-0.72)(x), Math.max(-0.31, arch(-1.17)(x))) + 0.002, Math.min(arch(-0.72)(x), -0.13)))),
      p('Gas', 'yellow', 'The lightest, so it sits highest.', () => layer((x) => Math.min(arch(-0.72)(x), -0.12), (x) => Math.min(arch(-0.72)(x), -0.12) + Math.max(0.002, arch(-0.72)(x) + 0.12))),
      p('Cap rock', 'brick', 'Too tight to pass through. It is the lid on the trap.', () => layer((x) => Math.max(arch(-0.7)(x), 0) * 0 + arch(-0.69)(x), (x) => arch(-0.4)(x))),
      p('Younger rock', 'sand', 'Laid down later, on top of everything.', () => layer((x) => arch(-0.39)(x), flat(0.62))),
    ],
  },
  {
    slug: 'geyser', title: 'Geyser', category, article: 'Geyser', tint: 'cobalt', axis: 'y', view: [28, 12],
    summary: 'A kettle in the ground. It boils, it erupts, and then it fills again.',
    what: 'A spring that throws out water and steam from time to time. Geysers exist only in a few places on Earth.',
    parts: [
      p('Hot rock', 'lava', 'Heated by magma that lies deeper still.', () => box(2.6, 0.35, 1.8, 0, -1.75, 0, undefined, 0.04)),
      p('Ground', 'rock', 'Heat comes up through it. It is drawn cut open here.', () => group(plate(holed(panel(2.6, 1.8, 0.04), circle(0.42, 0, 0)), -1.55, -1.05), pipe(0.85, 0.15, -1.04, 0.1, 'stone', OPEN))),
      p('Water', 'blue', 'The weight of the water on top keeps the bottom from boiling, until it is far too hot.', () => lathe(soft([[0, -1.54], [0.36, -1.5], [0.38, -1.2], [0.13, -0.95], [0.12, -0.3], [0.13, 0.05], [0, 0.06]], 40))),
      p('Cone', 'cream', 'Minerals left behind by water that has dried.', () => lathe(soft([[0.15, 0.11], [0.8, 0.11], [0.45, 0.35], [0.24, 0.5], [0.15, 0.48], [0.15, 0.12]], 30))),
      p('Eruption', 'sky', 'Some water turns to steam and throws the rest into the air.', () => group(lathe(soft([[0, 0.2], [0.11, 0.2], [0.1, 0.8], [0.18, 1.4], [0.12, 1.75], [0, 1.85]], 30)), many(26, (i) => { const a = i * 2.4; const t = i / 26; const r = 0.15 + 0.42 * Math.sin(t * 2.6); return at(ball(0.1 + 0.07 * chance(i)), r * Math.cos(a), 1.2 + 0.85 * t, r * Math.sin(a)); }, 'white'))),
    ],
  },
  {
    slug: 'barometer', title: 'Aneroid barometer', category, article: 'Barometer', tint: 'mint', axis: 'z', view: [-38, 16],
    summary: 'The air has weight. This is a machine that feels it change.',
    what: 'An instrument that measures air pressure. The change over time helps to forecast the weather.',
    parts: [
      p('Case', 'walnut', 'Not airtight, so the air inside is the same as outside.', () => facing(lathe([[0, -0.62], [1.3, -0.62], [1.4, -0.5], [1.4, 0.2], [1.24, 0.2], [1.24, -0.48], [0, -0.48]]))),
      p('Pressure cell', 'brass', 'A thin sealed box. High pressure squeezes it flatter.', () => facing(lathe([[0, -0.44], [0.6, -0.44], [0.66, -0.4], [0.6, -0.34], [0.52, -0.38], [0.44, -0.33], [0.36, -0.38], [0.28, -0.33], [0, -0.33]]))),
      p('Linkage', 'steel', 'Levers that make a tiny movement large enough to see.', () => group(rod([0, 0, -0.32], [0, 0, 0.2], 0.05), rod([0, 0, -0.2], [0.55, 0.35, -0.2], 0.04), rod([0.55, 0.35, -0.2], [0.55, 0.35, -0.46], 0.05), at(facing(disc(0.17, -0.05, 0.0, 'golden')), 0, 0, 0))),
      p('Dial', 'white', 'Marked with the pressure.', () => group(facing(pipe(1.2, 0.08, 0.04, 0.08)), ...Array.from({ length: 21 }, (_, i) => { const a = -0.8 + (i / 20) * 4.74; const [c, s] = [Math.cos(a), Math.sin(a)]; const r = i % 5 ? 0.97 : 0.88; return rod([r * c, r * s, 0.088], [1.08 * c, 1.08 * s, 0.088], 0.014, 'black'); }))),
      p('Hand', 'red', 'Moves up when dry air comes, and down before a storm.', () => group(rod([0, 0, 0.15], [0.5, 0.75, 0.15], 0.03, undefined, 0.012), rod([0, 0, 0.15], [-0.2, -0.3, 0.15], 0.03), facing(disc(0.09, 0.115, 0.2)))),
      p('Glass', 'glass', 'Keeps the dust out.', () => group(facing(disc(1.23, 0.22, 0.26)), facing(pipe(1.4, 1.23, 0.21, 0.32, 'brass')))),
    ],
  },
  {
    slug: 'rain-gauge', title: 'Rain gauge', category, article: 'Rain gauge', tint: 'cobalt', axis: 'y', view: [30, 14],
    summary: 'A funnel, a tube and a ruler. Weather science can be this simple.',
    what: 'An instrument that collects rain over a set time and measures how much has fallen.',
    parts: [
      p('Outer can', 'steel', 'Catches what spills over in very heavy rain.', () => lathe([[0, -1.6], [0.78, -1.6], [0.78, 0.6], [0.72, 0.6], [0.72, -1.52], [0, -1.52]], undefined, OPEN)),
      p('Rain', 'water', 'The tube is narrower than the funnel, so a little rain stands high enough to read.', () => disc(0.22, -1.42, -0.55)),
      p('Measuring tube', 'glass', 'Holds the water until someone reads it.', () => lathe([[0, -1.5], [0.28, -1.5], [0.28, 0.35], [0.23, 0.35], [0.23, -1.44], [0, -1.44]])),
      p('Scale', 'red', 'Read it at the same time every day.', () => many(12, (i) => at(turn(block(i % 4 ? 0.12 : 0.2, 0.018, 0.012, 0), 0, 0.5, 0), 0.14, -1.35 + i * 0.14, 0.27))),
      p('Funnel', 'steel', 'Of a known width, so every gauge counts the same way.', () => lathe([[0.08, 0.15], [0.12, 0.15], [0.12, 0.62], [0.82, 1.05], [0.82, 1.6], [0.77, 1.6], [0.77, 1.08], [0.08, 0.66]], undefined, OPEN)),
    ],
  },
  {
    slug: 'seismometer', title: 'Seismometer', category, article: 'Seismometer', tint: 'orange', axis: 'x', view: [28, 18],
    summary: 'When the ground shakes, everything moves but the heavy weight. That is the trick.',
    what: 'An instrument that responds to the shaking of the ground caused by quakes, volcanoes and explosions.',
    parts: [
      p('Frame', 'steel', 'Fixed to the ground, so it shakes with it.', () => group(box(3.4, 0.16, 1.5, 0, -1.1, 0, 'black', 0.04), box(0.2, 2.3, 0.3, -1.5, 0.1, 0, undefined, 0.03), rod([-1.4, 1.12, 0], [-0.6, 1.12, 0], 0.05))),
      p('Spring', 'golden', 'Holds the weight up, and lets the frame move without it.', () => at(group(coil(0.11, 0.02, 0.95, 9, 0.022), rod([0, 0.94, 0.0], [0, 1.1, 0], 0.02), rod([0, 0.03, 0], [0, -0.1, 0], 0.02)), -0.65, 0, 0), { to: [0, 0.7, 0] }),
      p('Weight', 'red', 'So heavy that it tends to stay where it is.', () => group(turn(disc(0.34, -0.25, 0.25), 0, 0, Math.PI / 2).translateY(0.65), rod([-1.38, 0, 0], [-0.92, 0, 0], 0.035, 'steel'))),
      p('Pen', 'blue', 'Fixed to the weight, so it draws the difference.', () => group(rod([-0.38, 0, 0], [0.5, 0, 0], 0.03), rod([0.5, 0, 0], [0.62, 0, 0], 0.03, undefined, 0.006))),
      p('Drum', 'cream', 'Turns slowly, with paper on it.', () => at(group(disc(0.42, -0.72, 0.72), disc(0.05, -1.0, -0.73, 'steel'), disc(0.05, 0.73, 0.9, 'steel')), 1.1, 0, 0)),
      p('Trace', 'black', 'A flat line on a quiet day. Not today.', () => wire(Array.from({ length: 90 }, (_, i): [number, number, number] => { const t = i / 89; const a = Math.PI - 0.9 + t * 1.9; const w = Math.exp(-((t - 0.4) ** 2) / 0.02); return [1.1 + 0.435 * Math.cos(a), 0.0 + w * 0.5 * Math.sin(i * 1.7), 0.435 * Math.sin(a)]; }), 0.012)),
    ],
  },
  {
    slug: 'weather-balloon', title: 'Weather balloon', category, article: 'Weather balloon', tint: 'sky', axis: 'y', view: [24, 6],
    summary: 'It carries a small box of instruments up to the stratosphere, and sends back the weather.',
    what: 'A high-altitude balloon that carries instruments to measure pressure, temperature, humidity and wind speed.',
    parts: [
      p('Radiosonde', 'white', 'The box of instruments. It sends its readings home by radio.', () => group(box(0.36, 0.5, 0.26, 0, -1.9, 0, undefined, 0.05), rod([0.18, -1.75, 0], [0.45, -1.6, 0], 0.018, 'steel'), rod([0, -2.16, 0], [0, -2.5, 0], 0.012, 'black'))),
      p('Reflector', 'steel', 'Sends radar back to the ground, so the balloon can be followed.', () => at(group(turn(block(0.6, 0.6, 0.012, 0), 0, 0, Math.PI / 4), turn(block(0.012, 0.6, 0.6, 0), Math.PI / 4, 0, 0), block(0.6, 0.012, 0.6, 0)), 0, -1.12, 0)),
      p('Parachute', 'red', 'Opens after the balloon bursts, and brings the box down gently.', () => group(lathe([[0.03, 0.0], [0.4, -0.35], [0.4, -0.33], [0.03, 0.03]]), around(6, () => rod([0.39, -0.34, 0], [0.02, -0.66, 0], 0.008, 'white')))),
      p('Line', 'black', 'Long, to keep the instruments clear of the balloon.', () => rod([0, -1.62, 0], [0, 0.3, 0], 0.01), { to: [0.8, 0, 0] }),
      p('Balloon', 'cream', 'Filled with a light gas. It grows as the air gets thinner, until it bursts.', () => lathe(soft([[0, 0.3], [0.07, 0.32], [0.08, 0.5], [0.5, 0.95], [0.88, 1.6], [0.7, 2.25], [0, 2.55]], 50))),
    ],
  },
  {
    slug: 'moon', title: 'Moon', category: 'Science', article: 'Internal structure of the Moon', tint: 'cobalt', axis: 'x', view: [38, 18],
    summary: 'Built in layers like the Earth, but with a very small core.',
    what: 'The Moon is a differentiated body, with a crust, a mantle and a core that are chemically distinct.',
    parts: [
      p('Crust', 'grey', 'Grey dust and rock, covered in craters. It is drawn too thick here.', () => group(shell(1.4, 1.28), ...Array.from({ length: 26 }, (_, i) => { const y = -0.85 + 1.7 * chance(i + 3); const a = Math.PI * 0.62 + chance(i + 40) * Math.PI * 1.2; const r = Math.sqrt(1 - y * y); const v = new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a)); const m = ring(0.05 + 0.13 * chance(i + 80), 0.018, 0, 'stone'); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); m.position.copy(v.multiplyScalar(1.395)); return m; }))),
      p('Mantle', 'sand', 'Makes up most of the Moon.', () => shell(1.27, 0.5)),
      p('Outer core', 'orange', 'Thought to be liquid iron.', () => shell(0.49, 0.3)),
      p('Inner core', 'yellow', 'Thought to be solid, and rich in iron.', () => ball(0.29)),
    ],
  },
  {
    slug: 'mars', title: 'Mars', category: 'Science', article: 'Mars', tint: 'cream', axis: 'x', view: [38, 18],
    summary: 'A cold desert, red because its dust is full of rust.',
    what: 'The fourth planet from the Sun. It is a desert-like rocky planet with a thin atmosphere, mostly carbon dioxide.',
    parts: [
      p('Polar caps', 'white', 'Water ice and frozen carbon dioxide.', () => many(2, (i) => at(ball(0.5, undefined, 1, 0.16, 1), 0, i ? 1.35 : -1.35, 0)), { count: 2, to: [-2.3, 0, 0] }),
      p('Crust', 'red', 'Rock under a layer of fine dust with iron oxide in it.', () => shell(1.4, 1.28)),
      p('Mantle', 'orange', 'Rock, hot long ago and much quieter now.', () => shell(1.27, 0.72)),
      p('Core', 'yellow', 'Mostly iron, nickel and sulphur.', () => ball(0.71)),
    ],
  },
  {
    slug: 'jupiter', title: 'Jupiter', category: 'Science', article: 'Jupiter', tint: 'cobalt', axis: 'x', view: [38, 14],
    summary: 'Bigger than all the other planets put together, and mostly made of hydrogen.',
    what: 'The fifth planet from the Sun and the largest in the Solar System. It is a gas giant.',
    parts: [
      p('Clouds', 'cream', 'Bands of cloud that blow in opposite directions, with one great red storm.', () => group(shell(1.4, 1.3, undefined, 0.94), ...[[-0.8, 0.08, 'orange'], [-0.42, 0.13, 'bread'], [0.28, 0.13, 'orange'], [0.72, 0.09, 'bread']].map(([y, w, f]) => { const R = 1.405; const at0 = (h: number): Point => [R * Math.sqrt(Math.max(0, 1 - (h / (R * 0.94)) ** 2)), h]; const [y0, y1] = [(y as number) - (w as number), (y as number) + (w as number)]; const outer = [0, 1, 2, 3, 4].map((k) => at0(y0 + ((y1 - y0) * k) / 4)); return lathe([...outer, ...[...outer].reverse().map(([r, h]): Point => [r - 0.03, h])], f as 'orange', OPEN); }), at(turn(ball(0.2, 'red', 1.5, 0.75, 0.25), 0.3, -0.22, 0), -0.3, -0.4, 1.35))),
      p('Hydrogen', 'sand', 'Gas above, which slowly turns to liquid as you go down.', () => shell(1.29, 0.95, undefined, 0.94)),
      p('Metallic hydrogen', 'steel', 'Pressed so hard that it conducts electricity. It makes a huge magnetic field.', () => shell(0.94, 0.4, undefined, 0.95)),
      p('Core', 'wood-dark', 'Thought to be a blurred mix of heavier material.', () => ball(0.39)),
    ],
  },
  {
    slug: 'comet', title: 'Comet', category: 'Science', article: 'Comet', tint: 'cobalt', axis: 'x', view: [18, 14],
    summary: 'A dirty snowball that grows a tail each time it comes near the Sun.',
    what: 'A small icy body that warms up and gives off gas when it passes close to the Sun.',
    parts: [
      p('Dust tail', 'cream', 'Curves behind, because the dust is slow to catch up.', () => group(...Array.from({ length: 7 }, (_, i) => { const s = (i - 3) * 0.11; return wire([[-0.05, s * 1.2, 0.12], [-1.0, s * 2 + 0.12, 0.2], [-2.0, s * 3 + 0.5, 0.3], [-2.9 + Math.abs(i - 3) * 0.15, s * 4 + 1.05, 0.4]], 0.035); }))),
      p('Gas tail', 'sky', 'Always points straight away from the Sun.', () => group(...Array.from({ length: 7 }, (_, i) => rod([-0.1, (i - 3) * 0.12, -0.2], [-3.1 + Math.abs(i - 3) * 0.2, (i - 3) * 0.17, -0.25], 0.04, undefined, 0.006))), { to: [-1.0, -0.9, 0] }),
      p('Nucleus', 'black', 'Ice, dust and rock. It is the only solid part.', () => at(lump(0.32, 2), 0.35, 0, 0)),
      p('Coma', 'plastic-clear', 'A thin cloud of gas and dust round the nucleus.', () => at(shell(0.8, 0.74, undefined, 1, null), 0.35, 0, 0)),
    ],
  },
  {
    slug: 'voyager', title: 'Voyager 1', category: space, article: 'Voyager 1', tint: 'cobalt', axis: 'y', view: [38, 16],
    summary: 'It left in 1977, and it has reached the space between the stars.',
    what: 'A space probe launched by NASA in 1977 to study the outer Solar System and the space beyond.',
    parts: [
      p('Power units', 'black', 'They make electricity from the heat of plutonium. Sunlight is too weak out there.', () => group(rod([-0.55, -0.2, 0], [-1.0, -0.5, 0], 0.03, 'steel'), many(3, (i) => { const m = lathe([[0, -0.17], [0.15, -0.17], [0.15, 0.17], [0, 0.17]]); return at(turn(m, 0, 0, 0.98), -1.18 - i * 0.31, -0.62 - i * 0.205, 0); })), { to: [-0.8, 0, 0] }),
      p('Body', 'grey', 'Ten sides, with the electronics inside.', () => group(plate(ngon(10, 0.58), -0.28, 0.05), at(ball(0.24, 'white'), 0, -0.36, 0))),
      p('Golden Record', 'golden', 'Sounds and pictures from Earth, for anyone who finds it.', () => at(facing(disc(0.19, 0, 0.03)), 0.0, -0.12, 0.56), { to: [0.2, 0, 1.0] }),
      p('Instruments', 'steel', 'Cameras and sensors, on an arm that keeps them clear of the rest.', () => group(rod([0.55, -0.15, 0], [1.55, 0.05, 0], 0.04), box(0.3, 0.26, 0.3, 1.7, 0.08, 0, 'black', 0.03), at(facing(disc(0.09, 0.0, 0.3, 'white')), 1.62, 0.32, -0.1)), { to: [1.0, 0, 0] }),
      p('Long boom', 'orange', 'Holds the magnetic sensors far from the metal of the craft.', () => group(rod([-0.2, -0.1, -0.55], [-0.95, 0.35, -2.4], 0.025), at(block(0.1, 0.1, 0.16, 0.02, 'white'), -0.95, 0.35, -2.45)), { to: [-0.3, 0.1, -0.9] }),
      p('Antenna', 'white', 'A dish that always points at the Earth.', () => group(lathe([[0.12, 0.12], [0.6, 0.22], [1.15, 0.52], [1.18, 0.56], [1.14, 0.57], [0.6, 0.28], [0, 0.17], [0, 0.12]]), around(3, () => rod([0.8, 0.38, 0], [0.12, 0.92, 0], 0.016, 'steel')), disc(0.16, 0.9, 0.97, 'steel'))),
    ],
  },
  {
    slug: 'lunar-module', title: 'Apollo Lunar Module', category: space, article: 'Apollo Lunar Module', tint: 'orange', axis: 'y', view: [32, 12],
    summary: 'A ship for the Moon only. Half of it stayed there.',
    what: 'The lander that carried Apollo astronauts between orbit round the Moon and its surface.',
    parts: [
      p('Legs', 'golden', 'Four, with wide pads so that they would not sink into the dust.', () => around(4, () => many(4, (k) => k === 0 ? rod([0.85, -0.35, 0], [1.42, -1.45, 0], 0.045) : k === 3 ? at(lathe([[0, 0], [0.2, 0.02], [0.24, 0.08], [0, 0.06]]), 1.44, -1.55, 0) : rod([0.8, -0.72, k === 1 ? 0.25 : -0.25], [1.2, -1.02, 0], 0.03))), { count: 4 }),
      p('Descent engine', 'steel', 'Slowed the fall, right down to the ground.', () => lathe([[0.1, -0.8], [0.12, -0.8], [0.34, -1.35], [0.31, -1.35], [0.07, -0.84]])),
      p('Descent stage', 'golden', 'Wrapped in foil against the heat. It became the launch pad.', () => plate(new THREE.Shape(Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * TAU; return new THREE.Vector2(0.98 * Math.cos(a), 0.98 * Math.sin(a)); })), -0.8, -0.15, undefined, 0.03)),
      p('Ladder', 'white', 'The last steps before the first step.', () => group(...[-0.1, 0.1].map((x) => rod([x, -0.2, 0.98], [x, -1.35, 1.25], 0.018)), ...Array.from({ length: 7 }, (_, i) => rod([-0.1, -0.35 - i * 0.14, 1.015 + i * 0.033], [0.1, -0.35 - i * 0.14, 1.015 + i * 0.033], 0.014))), { to: [0, 0, 1.0] }),
      p('Ascent stage', 'grey', 'The cabin for two. Only this part flew back up.', () => group(facing(disc(0.6, -0.5, 0.62)).translateY(0.52), ...[-1, 1].map((s) => at(ball(0.33, 'white', 0.9, 1.1, 1.2), s * 0.68, 0.36, -0.05)), ...[-1, 1].map((s) => at(turn(plate(poly([[-0.13, -0.12], [0.13, -0.12], [0.0, 0.14]]), 0, 0.02, 'black'), Math.PI / 2), s * 0.28, 0.68, 0.63)), box(0.36, 0.36, 0.03, 0, 0.2, 0.635, 'white', 0.01))),
      p('Docking hatch', 'steel', 'Where the crew went back to the ship that waited in orbit.', () => group(pipe(0.28, 0.2, 1.13, 1.32), disc(0.2, 1.14, 1.18, 'white'), rod([0.45, 1.05, -0.25], [0.6, 1.5, -0.35], 0.015), at(turn(lathe([[0, 0], [0.2, 0.08], [0.2, 0.1], [0, 0.03]]), 0.4), 0.6, 1.5, -0.35))),
    ],
  },
  {
    slug: 'webb-telescope', title: 'James Webb Space Telescope', category: space, article: 'James Webb Space Telescope', tint: 'cobalt', axis: 'y', view: [-34, 20],
    summary: 'A golden mirror in the shade of a parasol the size of a tennis court.',
    what: 'The largest telescope in space. It sees infrared light, from objects too old, distant or faint for Hubble.',
    parts: [
      p('Spacecraft bus', 'steel', 'Sits on the hot side, with the power, the radio and the engines.', () => group(box(0.7, 0.3, 0.6, 0, -1.02, 0, undefined, 0.03), box(0.5, 0.02, 1.0, 0, -1.02, 0.85, 'blue', 0.004))),
      p('Sunshield', 'pink', 'Five thin sheets with space between them. They keep the telescope very cold.', () => group(...Array.from({ length: 5 }, (_, i) => plate(poly([[-1.75 + i * 0.04, 0], [-0.75, 0.82 - i * 0.03], [0.75, 0.82 - i * 0.03], [1.75 - i * 0.04, 0], [0.75, -0.82 + i * 0.03], [-0.75, -0.82 + i * 0.03]]), -0.78 + i * 0.075, -0.765 + i * 0.075, i % 2 ? 'steel' : undefined))), { count: 5 }),
      p('Frame', 'black', 'Holds the mirrors still, and carries the instruments behind them.', () => group(box(0.7, 0.7, 0.3, 0, 0.55, -0.27, undefined, 0.03), rod([0, -0.44, -0.27], [0, 0.2, -0.27], 0.12)), { to: [0, 0.9, -1.1] }),
      p('Primary mirror', 'golden', 'Eighteen hexagons of beryllium, coated with gold.', () => { const spots: Point[] = []; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2 && (q || r)) spots.push([q * 0.39, (r + q / 2) * 0.45]); return many(spots.length, (i) => at(board(ngon(6, 0.25), 0, 0.05), spots[i][0], 0.65 + spots[i][1], -0.05)); }, { count: 18, to: [0, 0.9, 0] }),
      p('Secondary mirror', 'golden', 'Catches the light and sends it back through the middle.', () => group(at(facing(disc(0.13, 0, 0.05)), 0, 0.65, 1.3), ...[[0, 1.72], [-0.75, -0.2], [0.75, -0.2]].map(([x, y]) => rod([x, y, 0.05], [x * 0.12, 0.65 + (y - 0.65) * 0.1, 1.36], 0.02, 'black'))), { to: [0, 0.9, 1.1] }),
    ],
  },
  {
    slug: 'sputnik', title: 'Sputnik 1', category: space, article: 'Sputnik 1', tint: 'tomato', axis: 'x', view: [24, 14],
    summary: 'A polished ball that only said "beep", and changed the world.',
    what: 'The first artificial Earth satellite, launched by the Soviet Union on 4 October 1957.',
    parts: (() => {
      const half = (s: number) => () => turn(lathe([...Array.from({ length: 20 }, (_, i): Point => [Math.cos((i / 19) * (Math.PI / 2)), 0.02 + Math.sin((i / 19) * (Math.PI / 2))]), ...Array.from({ length: 20 }, (_, i): Point => [0.94 * Math.sin((i / 19) * (Math.PI / 2)), 0.02 + 0.94 * Math.cos((i / 19) * (Math.PI / 2))])]), 0, 0, (-s * Math.PI) / 2);
      return [
        p('Antennas', 'steel', 'Four long whips. Their radio beeps could be heard all over the world.', () => group(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => rod([-0.62, a * 0.56, b * 0.56], [-2.9, a * 1.15, b * 1.15], 0.022))), { count: 4 }),
        p('Rear half', 'steel', 'Polished, so it would not get too hot in the Sun.', half(-1)),
        p('Batteries', 'golden', 'Most of the weight of the satellite.', () => turn(group(pipe(0.6, 0.3, -0.42, 0.3), ...[0, 1, 2, 3, 4, 5].map((i) => box(0.02, 0.6, 0.12, 0.605 * Math.cos(i), -0.05, 0.605 * Math.sin(i), 'black', 0.004))), 0, 0, -Math.PI / 2)),
        p('Transmitter', 'green', 'The radio, held in the middle of the battery pack.', () => box(0.6, 0.3, 0.3, -0.03, 0, 0, undefined, 0.02)),
        p('Front half', 'steel', 'Bolted to the other half with a rubber seal between them.', half(1)),
      ];
    })(),
  },
] satisfies Thing[];
