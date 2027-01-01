import * as THREE from 'three';
import {
  around, at, ball, block, board, box, circle, disc, facing, group, holed, lathe, lying, many, OPEN,
  type Point, part as p, panel, pipe, plate, poly, ring, rod, soft, spin, type Thing, turn, wire, Y,
  Z,
} from './kit';

const category = 'Transportation';
const space = 'Aerospace';
const H = Math.PI / 2;
/** A small wheel facing the viewer. */
const wheel = (x: number, y: number, z: number, r: number, w: number) => at(facing(group(pipe(r, r * 0.55, -w / 2, w / 2, 'rubber'), disc(r * 0.56, -w / 2 + 0.01, w / 2 - 0.01, 'aluminium'))), x, y, z);
/** A square circuit board lying at the given height. */
const circuitBoard = (y: number) => box(1.6, 0.05, 1.6, 0, y, 0, 'green', 0.015);

export default [
  {
    slug: 'tyre', title: 'Tyre', category, article: 'Tire', tint: 'sun', axis: 'x', view: [34, 16],
    summary: 'The rubber gets the attention. The air carries the car.',
    what: 'A ring around the rim of a wheel. It passes the load of the vehicle to the ground and gives it grip. Most are filled with air.',
    parts: (() => {
      const band = (r0: number, r1: number, w: number, arc = OPEN) => lying(pipe(r1, r0, -w, w, undefined, arc));
      return [
        p('Tread', 'rubber', 'Grips the road. The grooves lead water away.', () => lying(group(...[-0.42, -0.14, 0.14, 0.42].map((y) => pipe(1.5, 1.4, y - 0.11, y + 0.11, undefined, OPEN)), pipe(1.42, 1.36, -0.55, 0.55, undefined, OPEN)))),
        p('Belts', 'steel', 'Bands of steel cord that keep the tread flat.', () => band(1.31, 1.35, 0.5)),
        p('Body ply', 'orange', 'Cords that hold the air pressure in.', () => lying(lathe([[0.86, -0.42], [1.05, -0.58], [1.24, -0.55], [1.3, -0.44], [1.3, 0.44], [1.24, 0.55], [1.05, 0.58], [0.86, 0.42], [0.86, 0.36], [1.05, 0.52], [1.21, 0.5], [1.26, 0.42], [1.26, -0.42], [1.21, -0.5], [1.05, -0.52], [0.86, -0.36]], undefined, OPEN))),
        p('Beads', 'copper', 'Hoops of wire that lock the tyre to the rim.', () => lying(group(ring(0.87, 0.045, -0.4), ring(0.87, 0.045, 0.4))), { count: 2 }),
        p('Rim', 'aluminium', 'The metal wheel. It closes the space for the air.', () => lying(group(lathe([[0.84, -0.5], [0.9, -0.5], [0.8, -0.3], [0.7, -0.2], [0.7, 0.2], [0.8, 0.3], [0.9, 0.5], [0.84, 0.5], [0.75, 0.3], [0.65, 0.2], [0.65, -0.2], [0.75, -0.3]]), around(5, () => box(0.5, 0.12, 0.2, 0.44, 0.22, 0)), disc(0.24, 0.12, 0.34)))),
      ];
    })(),
  },
  {
    slug: 'bicycle-wheel', title: 'Bicycle wheel', category, article: 'Bicycle wheel', tint: 'sky', axis: 'z', view: [-46, 14],
    summary: 'The hub does not stand on the lower spokes. It works because every one is pulled tight.',
    what: 'A wheel made for a bicycle, most commonly with wire spokes, which fits into the frame or fork and carries the tyre.',
    motion: {
      title: 'Roll',
      text: 'The axle is bolted to the frame and stays still. The hub turns round it on bearings, and takes the spokes, the rim and the tyre with it.',
      move: (part, t) => {
        for (const id of ['hub', 'spokes', 'rim', 'inner-tube', 'tyre']) spin(part(id), Z, -t * 1.6);
        return 'Everything turns except the axle.';
      },
    },
    parts: [
      p('Quick release', 'steel', 'Clamps the wheel into the fork.', () => at(facing(group(disc(0.03, -0.5, 0.45), disc(0.09, -0.5, -0.4), at(turn(box(0.5, 0.05, 0.1, 0.22, 0, 0, undefined, 0.02), 0, 0, -0.15), 0, -0.48, 0))), 0, 0, 0)),
      p('Axle', 'steel', 'Stays still while everything else goes round it.', () => facing(disc(0.05, -0.36, 0.36))),
      p('Hub', 'red', 'Turns on bearings, and has a flange on each side for the spokes.', () => facing(group(pipe(0.13, 0.07, -0.28, 0.28), pipe(0.24, 0.07, -0.25, -0.21), pipe(0.24, 0.07, 0.21, 0.25)))),
      p('Spokes', 'steel', 'Thin wires, each holding the rim by pulling on it.', () => facing(group(...[-1, 1].map((s) => around(14, (i) => { const a = 0.42 * (i % 2 ? 1 : -1); return rod([0.22 * Math.cos(a), 0.23 * s, 0.22 * Math.sin(a)], [1.31, 0.02 * s, 0], 0.012); })))), { count: 28 }),
      p('Rim', 'aluminium', 'A light hoop that carries the tyre.', () => facing(lathe([[1.28, -0.1], [1.42, -0.13], [1.42, -0.09], [1.36, -0.05], [1.36, 0.05], [1.42, 0.09], [1.42, 0.13], [1.28, 0.1]], undefined, undefined, 90))),
      p('Inner tube', 'pink', 'Holds the air.', () => facing(group(ring(1.46, 0.085), at(turn(disc(0.025, 0, 0.28, 'black'), 0, 0, -H), 1.1, 0, 0)))),
      p('Tyre', 'rubber', 'Grips the road and protects the tube.', () => facing(group(lathe(Array.from({ length: 25 }, (_, i): Point => { const a = -2.3 + (i / 24) * 4.6; return [1.47 + 0.15 * Math.cos(a), 0.15 * Math.sin(a)]; }).concat(Array.from({ length: 25 }, (_, i): Point => { const a = 2.3 - (i / 24) * 4.6; return [1.47 + 0.115 * Math.cos(a), 0.115 * Math.sin(a)]; })), undefined, undefined, 90)))),
    ],
  },
  {
    slug: 'spark-plug', title: 'Spark plug', category, article: 'Spark plug', tint: 'orange', axis: 'y', view: [28, 12],
    summary: 'A tiny gap that lightning has to jump, many times a second.',
    what: 'Delivers current to the combustion chamber of a petrol engine, where its spark lights the compressed fuel and air.',
    parts: [
      p('Ground electrode', 'steel', 'The other side of the gap. The spark lands here.', () => wire([[0.3, -1.3, 0], [0.3, -1.5, 0], [0.2, -1.66, 0], [-0.06, -1.68, 0]], 0.05)),
      p('Washer', 'copper', 'Seals the hole in the engine.', () => ring(0.4, 0.045, -0.46)),
      p('Shell', 'steel', 'Screws into the engine and takes the heat away. It is drawn cut open here.', () => group(pipe(0.34, 0.26, -1.35, -0.45, undefined, OPEN), ...Array.from({ length: 9 }, (_, i) => pipe(0.37, 0.33, -1.28 + i * 0.09, -1.24 + i * 0.09, undefined, OPEN)), pipe(0.46, 0.27, -0.42, -0.2, undefined, OPEN), many(5, (i) => { const a = Math.PI / 3 * i + Math.PI / 3 + H; return at(turn(block(0.52, 0.34, 0.14, 0.02), 0, -a + H, 0), 0.42 * Math.cos(a), -0.02, 0.42 * Math.sin(a)); }), pipe(0.36, 0.27, 0.15, 0.24, undefined, OPEN)), { to: [0, 0.1, 0] }),
      p('Insulator', 'white', 'Ceramic that keeps the high voltage in the middle.', () => group(lathe([[0.07, -1.4], [0.13, -1.4], [0.24, -0.6], [0.26, -0.2], [0.26, 0.24], [0.2, 0.3], [0.19, 1.3], [0.07, 1.3]]), ...[0.6, 0.78, 0.96, 1.14].map((y) => ring(0.19, 0.03, y))), { to: [0, 1.75, 0] }),
      p('Centre electrode', 'copper', 'Brings the current to the tip.', () => group(disc(0.055, -1.55, 0.2), disc(0.03, -1.62, -1.5, 'golden')), { to: [-0.9, 1.3, 0] }),
      p('Terminal', 'steel', 'The lead from the ignition clips on here.', () => group(disc(0.05, 0.2, 1.35), lathe([[0, 1.3], [0.13, 1.3], [0.13, 1.4], [0.08, 1.47], [0.13, 1.56], [0.11, 1.66], [0, 1.66]])), { to: [0, 2.6, 0] }),
    ],
  },
  {
    slug: 'disc-brake', title: 'Disc brake', category, article: 'Disc brake', tint: 'mint', axis: 'z', view: [-46, 16],
    summary: 'It stops a car the way you stop a bicycle wheel with two fingers.',
    what: 'A brake whose calipers squeeze pads against a disc to make friction, which slows the turning of a shaft such as an axle.',
    parts: (() => {
      const wedge = (r0: number, r1: number, half: number, z0: number, z1: number, bevel = 0) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, H - half, H + half, false); s.absarc(0, 0, r0, H + half, H - half, true); s.closePath(); return board(s, z0, z1, undefined, bevel); };
      return [
        p('Piston', 'steel', 'Pushed out by the brake fluid.', () => at(facing(group(pipe(0.19, 0.13, -0.68, -0.4), disc(0.19, -0.7, -0.66))), 0, 1.08, 0)),
        p('Inner pad', 'black', 'Rough material that rubs on the disc and wears away.', () => wedge(0.8, 1.34, 0.42, -0.28, -0.12)),
        p('Disc', 'steel', 'Turns with the wheel. Holes and gaps in it help it to cool.', () => group(...[[-0.1, -0.03], [0.03, 0.1]].map(([a, b]) => board(holed(circle(1.42), circle(0.72), ...Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; const r = i % 2 ? 0.95 : 1.2; return circle(0.045, r * Math.cos(t), r * Math.sin(t)); })), a, b)), facing(around(30, () => box(0.6, 0.06, 0.03, 1.06, 0, 0, undefined, 0.005))), board(holed(circle(0.74), circle(0.24), ...Array.from({ length: 5 }, (_, i) => circle(0.07, 0.48 * Math.cos(i * 1.2566), 0.48 * Math.sin(i * 1.2566)))), 0.1, 0.3), facing(pipe(0.74, 0.68, -0.1, 0.28)))),
        p('Outer pad', 'black', 'Presses on the other face, so that the forces balance.', () => wedge(0.8, 1.34, 0.42, 0.12, 0.26)),
        p('Caliper', 'red', 'A strong clamp that reaches around the edge of the disc.', () => group(wedge(0.86, 1.72, 0.44, 0.28, 0.5, 0.05), wedge(1.47, 1.72, 0.44, -0.6, 0.4, 0.04), wedge(0.8, 1.72, 0.32, -0.78, -0.3, 0.05))),
      ];
    })(),
  },
  {
    slug: 'hot-air-balloon', title: 'Hot air balloon', category: space, article: 'Hot air balloon', tint: 'sky', axis: 'y', view: [24, 6],
    summary: 'A very large bag of slightly lighter air.',
    what: 'An aircraft lighter than the air around it: a bag of heated air, called the envelope, with a basket and a burner hanging below.',
    parts: (() => {
      const line: Point[] = soft([[0.42, -0.2], [0.85, 0.45], [1.32, 1.3], [1.42, 1.95], [1.2, 2.6], [0.62, 3.05], [0.3, 3.13]], 30);
      const colours = ['red', 'yellow', 'white', 'orange'] as const;
      return [
        p('Basket', 'cardboard', 'Woven willow. It bends a little on landing.', () => group(plate(holed(panel(0.62, 0.52, 0.08), panel(0.54, 0.44, 0.05)), -1.75, -1.3), plate(panel(0.6, 0.5, 0.08), -1.78, -1.72), ...[-1.62, -1.5, -1.38].map((y) => plate(holed(panel(0.65, 0.55, 0.09), panel(0.6, 0.5, 0.07)), y, y + 0.03, 'wood')), plate(holed(panel(0.68, 0.58, 0.1), panel(0.54, 0.44, 0.05)), -1.31, -1.25, 'leather'))),
        p('Fuel', 'steel', 'Bottles of liquid propane.', () => group(...[-1, 1].map((x) => at(lathe([[0, -1.7], [0.09, -1.7], [0.09, -1.38], [0.05, -1.3], [0, -1.3]]), 0.17 * x, 0, -0.1))), { count: 2, to: [0.9, -0.1, 0] }),
        p('Burner', 'steel', 'Heats the air to climb. Without it, the air cools and you sink.', () => group(...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => rod([0.27 * x, -1.28, 0.22 * z], [0.2 * x, -0.82, 0.16 * z], 0.018)), box(0.46, 0.03, 0.38, 0, -0.82, 0), pipe(0.1, 0.07, -0.8, -0.6), at(lathe([[0, 0], [0.07, 0.06], [0.05, 0.22], [0, 0.42]], 'orange'), 0, -0.6, 0))),
        p('Ropes', 'black', 'Hang the basket from the envelope.', () => group(...[[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([x, z]) => [-0.4, 0.4].map((d) => { const a = Math.atan2(z, x) + d; return rod([0.21 * x, -0.82, 0.17 * z], [0.44 * Math.cos(a), -0.15, 0.44 * Math.sin(a)], 0.009); }))), { count: 8 }),
        p('Envelope', 'red', 'Holds the hot air. Air grows lighter as it warms up.', () => group(...Array.from({ length: 16 }, (_, i) => lathe([...line, ...line.map(([r, y]): Point => [r - 0.02, y]).reverse()], colours[i % 4], [(i / 16) * Math.PI * 2, ((i + 1) / 16) * Math.PI * 2], 96)), pipe(0.43, 0.4, -0.32, -0.18, 'black'))),
        p('Vent', 'blue', 'The pilot opens it to let hot air out.', () => lathe([[0, 3.18], [0.33, 3.12], [0.33, 3.09], [0, 3.15]])),
      ];
    })(),
  },
  {
    slug: 'saturn-v', title: 'Saturn V', category: space, article: 'Saturn V', tint: 'cobalt', axis: 'x', view: [24, 24],
    summary: 'Three rockets in a stack, each built to throw the next one higher.',
    what: 'A retired American rocket that NASA developed for the Apollo program, to take people to the Moon. It had three stages.',
    parts: (() => {
      const nozzle = (r: number, y: number, h: number) => lathe([[r * 0.35, y + h], [r * 0.6, y + h * 0.6], [r, y], [r - 0.02, y], [r * 0.52, y + h * 0.6], [r * 0.25, y + h]], 'grey');
      const five = (r: number, d: number, y: number, h: number) => group(nozzle(r, y, h), ...[0, 1, 2, 3].map((i) => at(nozzle(r, y, h), d * Math.cos(i * H + 0.78), 0, d * Math.sin(i * H + 0.78))));
      const bands = (r: number, y0: number, y1: number) => group(...[0, 2].map((i) => pipe(r + 0.006, r - 0.05, y0, y1, 'black', [i * H, (i + 1) * H])));
      return [
        p('First stage engines', 'steel', 'Five of them lift the whole rocket off the ground.', () => lying(five(0.13, 0.27, -3.3, 0.32)), { count: 5 }),
        p('First stage', 'white', 'The largest stage. It drops away when it is empty.', () => lying(group(disc(0.42, -3.0, -1.35), bands(0.42, -2.9, -2.5), bands(0.42, -1.8, -1.45), ...[0, 1, 2, 3].map((i) => turn(group(lathe([[0, -3.1], [0.16, -3.1], [0.1, -2.75], [0, -2.6]]).translateX(0.36), box(0.22, 0.2, 0.02, 0.56, -3.0, 0, undefined, 0.005)), 0, i * H + 0.78, 0))))),
        p('Second stage', 'white', 'Lights up high, where the air is thin.', () => lying(group(five(0.07, 0.2, -1.32, 0.2), disc(0.42, -1.1, -0.1), pipe(0.425, 0.4, -1.15, -1.0, 'black')))),
        p('Interstage', 'grey', 'Joins two stages of different widths.', () => lying(disc(0.42, -0.08, 0.28, undefined, 0.28))),
        p('Third stage', 'white', 'Gives the last push, towards the Moon.', () => lying(group(nozzle(0.12, 0.22, 0.2), disc(0.28, 0.42, 1.15), bands(0.28, 0.5, 0.7), pipe(0.285, 0.26, 1.08, 1.15, 'black')))),
        p('Lunar module', 'golden', 'The lander. It rode inside a cover behind the crew.', () => lying(group(disc(0.15, 1.3, 1.42), ball(0.1, 'grey').translateY(1.5), ...[0, 1, 2, 3].map((i) => turn(rod([0.12, 1.36, 0], [0.22, 1.2, 0], 0.012), 0, i * H, 0)))), { to: [2.55, 0.75, 0] }),
        p('Adapter', 'white', 'Covers the lander on the way up.', () => lying(lathe([[0.26, 1.17], [0.28, 1.17], [0.19, 1.75], [0.17, 1.75]], undefined, OPEN))),
        p('Service module', 'aluminium', 'Engine, power and supplies for the crew.', () => lying(group(disc(0.19, 1.77, 2.12), nozzle(0.09, 1.64, 0.13)))),
        p('Command module', 'steel', 'Where the crew sat, and the only part that came home.', () => lying(disc(0.19, 2.14, 2.38, undefined, 0.04))),
        p('Escape tower', 'white', 'A small rocket to pull the crew clear if something went wrong.', () => lying(group(...[0, 1, 2, 3].map((i) => turn(rod([0.07, 2.4, 0], [0.04, 2.7, 0], 0.009, 'red'), 0, i * H, 0)), disc(0.045, 2.7, 3.05), disc(0.045, 3.05, 3.18, undefined, 0.005)))),
      ];
    })(),
  },
  {
    slug: 'hubble-space-telescope', title: 'Hubble Space Telescope', category: space, article: 'Hubble Space Telescope', tint: 'lilac', axis: 'x', view: [30, 20],
    summary: 'A reflecting telescope with solar panels, above the blur of the air.',
    what: 'A space telescope launched into low orbit around Earth in 1990. It is one of the largest and most versatile.',
    parts: [
      p('Instruments', 'golden', 'Cameras and spectrographs that study the light.', () => lying(group(...[0, 1, 2, 3].map((i) => turn(box(0.32, 0.6, 0.32, 0.25, -1.55, 0.2, i % 2 ? 'sky' : undefined), 0, i * H, 0))))),
      p('Aft shroud', 'aluminium', 'Covers the instruments. It is drawn cut open here.', () => lying(group(pipe(0.66, 0.62, -1.95, -1.05, undefined, OPEN), disc(0.66, -1.98, -1.93, 'steel'), ...[-1.8, -1.5, -1.2].map((y) => pipe(0.675, 0.65, y, y + 0.03, 'golden', OPEN))))),
      p('Main mirror', 'aluminium', 'Curved glass with a thin shiny coat, and a hole in the middle.', () => lying(lathe([[0.12, -0.95], [0.6, -0.95], [0.6, -0.8], [0.35, -0.87], [0.12, -0.89]], 'sky'))),
      p('Second mirror', 'black', 'Sends the light back through the hole in the first one.', () => lying(group(disc(0.13, 0.62, 0.72), ...[0, 1, 2, 3].map((i) => turn(box(0.4, 0.05, 0.012, 0.3, 0.68, 0, 'grey', 0.004), 0, i * H, 0))))),
      p('Tube', 'aluminium', 'Keeps stray light away from the mirrors.', () => lying(group(pipe(0.5, 0.47, -0.6, 1.5, undefined, OPEN), pipe(0.66, 0.5, -1.03, -0.6, undefined, OPEN), ...[-0.2, 0.3, 0.8, 1.3].map((y) => pipe(0.515, 0.49, y, y + 0.03, 'golden', OPEN)))), { to: [0.6, 1.6, 0] }),
      p('Solar panels', 'blue', 'Turn sunlight into power.', () => group(...[-1, 1].map((z) => group(at(group(block(1.5, 0.03, 0.8, 0.01), ...[-0.5, 0, 0.5].map((x) => box(0.015, 0.035, 0.8, x, 0, 0, 'golden', 0.003))), -0.2, 0, 1.2 * z), rod([-0.2, 0, 0.5 * z], [-0.2, 0, 0.82 * z], 0.025, 'steel')))), { count: 2, to: [0.6, 0, 0.9] }),
      p('Aperture door', 'aluminium', 'Can shut to protect the mirrors from the Sun.', () => at(turn(disc(0.5, -0.015, 0.015), 0, 0, -0.45), 1.95, 0.72, 0)),
    ],
  },
  {
    slug: 'sailboat', title: 'Sailboat', category, article: 'Sailboat', tint: 'sky', axis: 'y', view: [24, 12],
    summary: 'A wing above the water and a wing below it, pulling against each other.',
    what: 'A boat that is moved partly or entirely by its sails, and that is smaller than a sailing ship.',
    parts: (() => {
      const outline = (k: number): Point[] => { const c = new THREE.CatmullRomCurve3([[1.75, 0], [1.1, 0.34], [0.2, 0.48], [-1.0, 0.42], [-1.5, 0.3]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(24); return [...c.map((v): Point => [v.x * k, v.z * k]), ...c.reverse().slice(0, -1).map((v): Point => [v.x * k, -v.z * k])]; };
      return [
        p('Keel', 'grey', 'Stops the boat sliding sideways. Its weight holds the boat upright.', () => board(poly([[-0.35, -0.3], [0.4, -0.3], [0.25, -1.15], [-0.2, -1.15]]), -0.045, 0.045, undefined, 0.02)),
        p('Rudder', 'red', 'Turns the boat by turning the water.', () => group(board(poly([[-1.62, 0.05], [-1.4, 0.05], [-1.45, -0.75], [-1.65, -0.7]]), -0.025, 0.025), rod([-1.5, 0.18, 0], [-0.95, 0.26, 0], 0.025, 'wood'), box(0.06, 0.3, 0.06, -1.52, 0.08, 0, 'steel', 0.01))),
        p('Hull', 'blue', 'Keeps the water out and slips through it.', () => { const m = plate(poly(outline(1)), -0.35, 0.12); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) if (v.getY(i) < 0) { v.setX(i, v.getX(i) * 0.78); v.setZ(i, v.getZ(i) * 0.4); } m.geometry.computeVertexNormals(); return group(m, plate(holed(poly(outline(1.012)), poly(outline(0.96))), 0.06, 0.2, 'white')); }),
        p('Deck', 'wood', 'Somewhere to stand, with a sunken place to steer from.', () => plate(holed(poly(outline(0.95)), panel(0.8, 0.42, 0.08, -0.85, 0)), 0.13, 0.18)),
        p('Mast and boom', 'aluminium', 'Hold the mainsail up and out.', () => group(disc(0.045, 0.15, 3.3), rod([0, 0.62, 0], [-1.45, 0.58, 0.18], 0.035), rod([0, 3.2, 0], [1.68, 0.2, 0], 0.009, 'steel'), rod([0, 3.25, 0], [-1.45, 0.2, 0], 0.009, 'steel'))),
        p('Mainsail', 'white', 'A curved wing. Wind flowing over it pulls the boat along.', () => { const m = board(poly([[-0.06, 0.7], [-1.35, 0.66], [-0.9, 1.6], [-0.06, 3.15]]), 0, 0.02); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) - v.getX(i) * 0.12); return group(m, ...[1.2, 1.75, 2.3].map((y) => rod([-0.08, y, 0.03], [-0.55 + (y - 1.2) * 0.15, y + 0.05, 0.08], 0.012, 'red'))); }),
        p('Jib', 'orange', 'The front sail. It and the mainsail change the wind for each other.', () => { const m = board(poly([[1.55, 0.42], [0.12, 0.45], [0.14, 2.8]]), 0, 0.02); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) + (1.55 - v.getX(i)) * 0.14); return m; }, { to: [1.7, 1.2, 0] }),
      ];
    })(),
  },
  {
    slug: 'submarine', title: 'Submarine', category, article: 'Submarine', tint: 'mint', axis: 'x', view: [30, 16],
    summary: 'It sinks by letting water in, and rises by blowing it out.',
    what: 'A vessel that can work under water by itself, unlike a submersible, which has a more limited ability.',
    parts: (() => {
      const skin: Point[] = soft([[0, -1.9], [0.2, -1.6], [0.5, -0.8], [0.56, 0.4], [0.5, 1.1], [0.3, 1.5], [0, 1.62]], 44);
      return [
        p('Propeller', 'golden', 'Pushes the water backwards.', () => at(lying(group(disc(0.09, -0.12, 0.12), around(5, () => turn(box(0.34, 0.03, 0.18, 0.22, 0, 0, undefined, 0.014), 0.6, 0, 0)))), -2.0, 0, 0)),
        p('Rudders and planes', 'red', 'Steer left and right, up and down.', () => lying(group(...[0, 1, 2, 3].map((i) => turn(board(poly([[0.12, -1.72], [0.55, -1.72], [0.5, -1.42], [0.24, -1.35]]), -0.02, 0.02), 0, i * H, 0)), pipe(0.24, 0.12, -1.6, -1.45)))),
        p('Engine', 'green', 'Drives the propeller.', () => group(lying(disc(0.05, -1.7, -0.7, 'steel')), box(0.55, 0.42, 0.42, -0.72, -0.05, 0), ...[0, 1, 2].map((i) => box(0.1, 0.12, 0.3, -0.88 + i * 0.16, 0.2, 0, 'grey', 0.02)))),
        p('Ballast tanks', 'blue', 'Filled with water to dive, and with air to come up.', () => group(...[-1, 1].map((z) => at(lying(lathe([[0, -0.75], [0.1, -0.7], [0.12, -0.6], [0.12, 0.7], [0.1, 0.8], [0, 0.85]])), 0.2, -0.24, 0.27 * z))), { count: 2, to: [0, -0.9, 0] }),
        p('Living space', 'cream', 'Decks inside the hull that hold the crew and the air they breathe.', () => group(box(1.45, 0.05, 0.75, 0.35, 0.0, 0, 'wood', 0.01), ...[-0.2, 0.3, 0.8].map((x) => box(0.34, 0.2, 0.22, x, 0.13, -0.1, x === 0.3 ? 'orange' : undefined)))),
        p('Hull', 'yellow', 'Strong enough to hold back the weight of the sea. It is drawn cut open here.', () => { const m = lathe([...skin, ...skin.map(([r, y]): Point => [Math.max(r - 0.035, 0), y * 0.985]).reverse()], undefined, [0, Math.PI * 1.5]); return group(lying(turn(m, 0, Math.PI, 0)));}, { to: [0, 1.35, 0] }),
        p('Tower', 'yellow', 'Stands clear of the waves on the surface.', () => group(plate(panel(0.62, 0.26, 0.12, 0.4, 0), 0.5, 0.92, undefined, 0.02), rod([0.5, 0.9, 0], [0.5, 1.28, 0], 0.03, 'steel'), box(0.13, 0.07, 0.07, 0.54, 1.29, 0, 'steel', 0.02)), { to: [0, 1.75, 0] }),
      ];
    })(),
  },
  {
    slug: 'helicopter', title: 'Helicopter', category: space, article: 'Helicopter', tint: 'tomato', axis: 'y', view: [32, 16],
    summary: 'Its wings go round, so that the rest of it can stay where it is.',
    what: 'An aircraft lifted and pushed by spinning rotors. It can take off straight up, hover, and fly in any direction.',
    motion: {
      title: 'Fly',
      text: 'The main rotor pushes air down to lift the helicopter. Turning it also twists the body the other way, and the small rotor on the tail pushes back against that. Real blades turn much faster.',
      move: (part, t) => {
        spin(part('main-rotor'), Y, t * 4);
        spin(part('mast-and-swashplate'), Y, t * 4);
        spin(part('tail-rotor'), Z, t * 7);
        return 'The tail rotor keeps the body from spinning.';
      },
    },
    parts: [
      p('Skids', 'black', 'Tubes to land on.', () => group(...[-1, 1].map((z) => group(wire([[-0.75, -0.75, 0.42 * z], [0.75, -0.75, 0.42 * z], [1.0, -0.66, 0.42 * z]], 0.035), ...[-0.4, 0.45].map((x) => rod([x, -0.75, 0.42 * z], [x, -0.4, 0.22 * z], 0.028)))))),
      p('Seats', 'orange', 'For the pilot and a passenger, facing the controls.', () => group(...[-1, 1].map((z) => group(box(0.34, 0.08, 0.26, 0.32, -0.2, 0.17 * z), at(turn(block(0.08, 0.42, 0.26), 0, 0, 0.15), 0.13, 0.0, 0.17 * z))), box(0.16, 0.26, 0.5, 0.74, -0.18, 0, 'black')), { to: [1.7, 0.2, 0] }),
      p('Cabin', 'red', 'Holds the people, with windows all round.', () => { const m = ball(0.62, undefined, 1.35, 0.85, 0.75); return group(at(m, 0.1, -0.05, 0), at(ball(0.6, 'plastic-tube', 1.2, 0.8, 0.76), 0.24, 0.04, 0)); }),
      p('Tail boom', 'red', 'A long arm that gives the small rotor its leverage.', () => group(rod([-0.5, 0.1, 0], [-2.2, 0.28, 0], 0.17, undefined, 0.06), board(poly([[-2.1, 0.25], [-2.4, 0.75], [-2.2, 0.75], [-1.9, 0.3]]), -0.02, 0.02), box(0.24, 0.03, 0.7, -1.7, 0.24, 0, 'white', 0.01)), { to: [-0.8, 0.55, 0] }),
      p('Tail rotor', 'yellow', 'Pushes sideways, or the whole body would spin.', () => at(group(turn(block(0.09, 0.85, 0.02, 0.008), 0, 0, 0.5), at(facing(disc(0.05, -0.12, 0.04, 'steel')), 0, 0, 0)), -2.22, 0.4, 0.14), { to: [-1.5, 0.55, 0.3] }),
      p('Engine', 'grey', 'Turns both rotors.', () => group(box(0.75, 0.24, 0.42, -0.15, 0.56, 0, undefined, 0.09), at(lying(pipe(0.1, 0.07, -0.62, -0.4, 'steel')), 0, 0.58, 0))),
      p('Mast and swashplate', 'steel', 'Passes the tilt of the pilot\'s stick up to the spinning blades.', () => group(disc(0.045, 0.66, 1.05), disc(0.15, 0.76, 0.79), disc(0.15, 0.81, 0.84), ...[0, 1, 2].map((i) => rod([0.13 * Math.cos(i * 2.1), 0.82, 0.13 * Math.sin(i * 2.1)], [0.13 * Math.cos(i * 2.1), 1.0, 0.13 * Math.sin(i * 2.1)], 0.012)))),
      p('Main rotor', 'black', 'Long thin wings. Their speed makes the lift.', () => group(disc(0.11, 1.0, 1.1, 'steel'), around(3, () => turn(box(2.0, 0.025, 0.15, 1.1, 1.06, 0, undefined, 0.01), 0.06, 0, 0)), around(3, () => box(0.12, 0.028, 0.152, 2.04, 1.06, 0, 'yellow', 0.01))), { count: 3 }),
    ],
  },
  {
    slug: 'tram', title: 'Tram', category, article: 'Tram', tint: 'leaf', axis: 'y', view: [34, 18],
    summary: 'An electric train that waits at the traffic lights.',
    what: 'An urban rail vehicle that runs on tracks in public streets or beside them, generally at the level of the street.',
    parts: [
      p('Track', 'steel', 'Two rails sunk into the street. One carries the current back.', () => group(box(4.2, 0.08, 1.4, 0, -0.12, 0, 'asphalt', 0.01), ...[-1, 1].map((z) => box(4.2, 0.07, 0.08, 0, -0.06, 0.38 * z, undefined, 0.01)))),
      p('Bogies', 'black', 'Wheels and motors on a frame that swivels in the bends.', () => group(...[-1.05, 1.05].map((x) => group(box(0.85, 0.12, 0.5, x, 0.2, 0), ...[-0.26, 0.26].flatMap((d) => [-1, 1].map((z) => wheel(x + d, 0.15, 0.38 * z, 0.17, 0.07)))))), { count: 2 }),
      p('Floor', 'grey', 'Low, so that you can step in from the pavement.', () => box(3.5, 0.1, 0.94, 0, 0.36, 0)),
      p('Seats', 'orange', 'Rows by the windows, with room to stand between them.', () => group(...Array.from({ length: 6 }, (_, i) => [-1, 1].map((z) => group(box(0.24, 0.05, 0.26, -1.2 + i * 0.48, 0.58, 0.28 * z), box(0.05, 0.32, 0.26, -1.32 + i * 0.48, 0.72, 0.28 * z)))).flat()), { count: 12 }),
      p('Body', 'green', 'Doors and large windows on a light frame.', () => group(...[-1, 1].map((z) => { const windows = Array.from({ length: 6 }, (_, i) => panel(0.44, 0.52, 0.04, -1.35 + i * 0.54, 1.02)); return at(board(holed(panel(3.5, 1.2, 0.08, 0, 0.95), ...windows), -0.02, 0.02), 0, 0, 0.46 * z); }), ...[-1, 1].map((x) => at(turn(board(holed(panel(0.92, 1.2, 0.08, 0, 0.95), panel(0.74, 0.56, 0.05, 0, 1.08)), -0.02, 0.02), 0, H, 0), 1.74 * x, 0, 0)), ...[-1, 1].map((z) => box(3.5, 0.1, 0.02, 0, 0.62, 0.485 * z, 'cream', 0.005)), ...[-0.3, 0.3].map((z) => at(ball(0.06, 'light'), 1.77, 0.55, z)))),
      p('Roof', 'cream', 'Carries the electrical boxes out of the way.', () => group(box(3.56, 0.1, 1.0, 0, 1.6, 0, undefined, 0.045), box(0.7, 0.13, 0.5, -0.9, 1.71, 0, 'grey'), box(0.5, 0.1, 0.45, 1.05, 1.7, 0, 'grey'))),
      p('Pantograph', 'red', 'A springy arm that slides along the wire and collects the power.', () => group(...[-1, 1].map((z) => group(rod([-0.15, 1.66, 0.15 * z], [0.35, 1.95, 0.15 * z], 0.02), rod([0.35, 1.95, 0.15 * z], [-0.02, 2.25, 0.12 * z], 0.02))), box(0.08, 0.03, 0.8, -0.02, 2.27, 0, 'black', 0.01))),
      p('Overhead wire', 'copper', 'Hangs over the street and brings the electricity.', () => rod([-2.1, 2.31, 0], [2.1, 2.31, 0], 0.014)),
    ],
  },
  {
    slug: 'traffic-light', title: 'Traffic light', category: 'Infrastructure', article: 'Traffic light', tint: 'sun', axis: 'z', view: [-44, 12],
    summary: 'Three lamps, and an agreement between strangers.',
    what: 'A signal at a road junction or crossing that controls the flow of traffic, usually with three lights that each have a meaning.',
    parts: (() => {
      const spots = [['red', 0.92], ['yellow', 0], ['green', -0.92]] as const;
      return [
        p('Pole', 'grey', 'Holds the lights where every driver can see them.', () => group(disc(0.1, -2.6, 1.7), disc(0.24, -2.62, -2.52), ...[-0.9, 0.9].map((y) => rod([0, y, 0], [0, y, 0.35], 0.05)))),
        p('Housing', 'black', 'A weatherproof box, drawn without its door.', () => group(board(holed(panel(1.0, 2.9, 0.14), panel(0.9, 2.8, 0.1)), 0.3, 0.75), board(panel(0.98, 2.88, 0.13), 0.28, 0.34))),
        p('Light panels', 'green', 'Boards covered in LEDs.', () => group(...spots.map(([f, y]) => at(facing(group(disc(0.32, 0.45, 0.49), ...[0.1, 0.2, 0.28].map((r, k) => around(6 + k * 5, () => at(ball(0.024), r, 0.5, 0), f)))), 0, y, 0))), { count: 3 }),
        p('Lenses', 'red', 'Coloured covers that spread the light towards the road.', () => group(...spots.map(([f, y]) => at(facing(lathe([[0, 0.8], [0.2, 0.78], [0.37, 0.7], [0.37, 0.66], [0, 0.72]], f)), 0, y, 0))), { count: 3 }),
        p('Front', 'black', 'The door, with one opening for each light.', () => board(holed(panel(1.0, 2.9, 0.14), ...spots.map(([, y]) => circle(0.36, 0, y))), 0.76, 0.84)),
        p('Visors', 'black', 'Keep the sunshine out, so that a light which is off looks off.', () => group(...spots.map(([, y]) => at(facing(pipe(0.41, 0.375, 0.84, 1.2, undefined, [Math.PI * 0.72, Math.PI * 2.28])), 0, y, 0))), { count: 3 }),
      ];
    })(),
  },
  {
    slug: 'quadcopter', title: 'Quadcopter', category: space, article: 'Quadcopter', tint: 'pink', axis: 'y', view: [30, 28],
    summary: 'No rudder, no flaps. It steers only by changing the speed of four motors.',
    what: 'A kind of helicopter with four rotors. The design stayed a curiosity until the modern unmanned drone arrived.',
    motion: {
      title: 'Fly',
      text: 'Neighbouring propellers turn opposite ways. Their twists on the body cancel, so it does not need a tail rotor. Real propellers turn much faster.',
      move: (part, t) => {
        part('propellers').children.forEach((o, i) => { spin(o, Y, (i % 2 ? -5 : 5) * t); });
        return 'Two turn one way, two turn the other.';
      },
    },
    parts: (() => {
      const four = (make: (i: number) => THREE.Object3D) => group(...[0, 1, 2, 3].map((i) => at(make(i), 1.25 * Math.cos(i * H + 0.78), 0, 1.25 * Math.sin(i * H + 0.78))));
      return [
        p('Camera', 'black', 'Hangs on a small motor that keeps the picture level.', () => at(group(box(0.26, 0.24, 0.24, 0, -0.32, 0, undefined, 0.05), at(facing(disc(0.09, 0.12, 0.17, 'sky')), 0, -0.32, 0), box(0.05, 0.22, 0.12, 0.16, -0.22, 0, 'grey', 0.02)), 0, 0, 0.55)),
        p('Legs', 'grey', 'Take the landing.', () => four(() => rod([0, -0.02, 0], [0, -0.52, 0], 0.05, undefined, 0.03)), { count: 4 }),
        p('Frame', 'white', 'Stiff and light, with an arm for each motor.', () => group(plate(panel(0.95, 1.25, 0.25), -0.06, 0.06, undefined, 0.02), ...[0, 1, 2, 3].map((i) => rod([0, 0, 0], [1.25 * Math.cos(i * H + 0.78), 0, 1.25 * Math.sin(i * H + 0.78)], 0.075)), four(() => disc(0.17, -0.07, 0.07)))),
        p('Battery', 'yellow', 'The heaviest part, so it sits in the middle.', () => box(0.45, 0.16, 0.75, 0, 0.15, -0.1)),
        p('Flight controller', 'green', 'Feels every tilt and corrects it, many times a second.', () => group(box(0.42, 0.04, 0.42, 0, 0.27, 0.0, undefined, 0.01), box(0.16, 0.05, 0.16, 0, 0.31, 0, 'black', 0.01), box(0.08, 0.05, 0.12, 0.13, 0.31, 0.1, 'grey', 0.01))),
        p('Shell', 'white', 'Keeps out the rain and the dust.', () => { const m = ball(0.5, undefined, 0.95, 0.6, 1.2); const v = m.geometry.getAttribute('position'); for (let i = 0; i < v.count; i++) if (v.getY(i) < 0) v.setY(i, 0); m.geometry.computeVertexNormals(); return at(m, 0, 0.1, 0); }),
        p('Motors', 'copper', 'One for each propeller. Neighbours turn in opposite directions.', () => four(() => group(pipe(0.13, 0.09, 0.07, 0.22), disc(0.14, 0.2, 0.25, 'black'), disc(0.03, 0.25, 0.34, 'steel'))), { count: 4 }),
        p('Propellers', 'orange', 'Small wings that push the air down.', () => four((i) => turn(group(...[-1, 1].map((s) => at(turn(block(0.62, 0.02, 0.13, 0.009), 0.18 * s, 0, 0), 0.32 * s, 0.31, 0)), disc(0.05, 0.28, 0.35, 'black')), 0, i * 0.8, 0)), { count: 4 }),
      ];
    })(),
  },
  {
    slug: 'cubesat', title: 'CubeSat', category: space, article: 'CubeSat', tint: 'cobalt', axis: 'y', view: [32, 24],
    summary: 'A satellite small enough to carry in one hand.',
    what: 'A class of small satellite built from standard cube-shaped modules, often using ordinary parts that anyone can buy.',
    parts: [
      p('Lower antennas', 'yellow', 'Fold flat for the launch and spring out in orbit.', () => group(...[0, 1, 2, 3].map((i) => turn(box(1.3, 0.015, 0.05, 1.3, -0.96, 0.6, undefined, 0.005), 0, i * H, 0))), { count: 4 }),
      p('Camera', 'black', 'Looks down at the Earth.', () => group(disc(0.3, -0.98, -0.6), pipe(0.36, 0.3, -1.0, -0.92, 'steel'), disc(0.26, -1.0, -0.97, 'sky'))),
      p('Batteries', 'orange', 'Keep it running on the dark side of the orbit.', () => group(circuitBoard(-0.5), ...[-0.33, 0, 0.33].map((z) => at(lying(group(disc(0.13, -0.5, 0.45), disc(0.05, 0.45, 0.52, 'steel'))), 0, -0.33, z)))),
      p('Computer', 'green', 'Runs the satellite and stores what it measures.', () => group(circuitBoard(-0.05), box(0.4, 0.07, 0.4, -0.2, 0.0, 0.1, 'black', 0.01), box(0.2, 0.06, 0.3, 0.35, 0.0, -0.2, 'grey', 0.01))),
      p('Radio', 'green', 'Talks to the ground each time it passes over.', () => group(circuitBoard(0.4), box(0.6, 0.14, 0.5, 0.1, 0.49, 0, 'steel', 0.02))),
      p('Frame', 'aluminium', 'Four rails that slide out of the launcher.', () => group(...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.13, 2.05, 0.13, 0.87 * x, 0, 0.87 * z, undefined, 0.02))), ...[-0.94, 0.94].flatMap((y) => [box(1.7, 0.08, 0.08, 0, y, 0.87), box(1.7, 0.08, 0.08, 0, y, -0.87), box(0.08, 0.08, 1.7, 0.87, y, 0), box(0.08, 0.08, 1.7, -0.87, y, 0)])), { to: [0, 0, 0] }),
      p('Solar panels', 'blue', 'Cover every side, since any of them may face the Sun.', () => group(...[0, 1, 2, 3].map((i) => turn(group(box(1.56, 1.72, 0.03, 0, 0, 0.93, 'golden', 0.008), ...[-1, 1].flatMap((x) => [-1, 0, 1].map((y) => box(0.72, 0.53, 0.02, 0.38 * x, 0.56 * y, 0.952, undefined, 0.006)))), 0, i * H, 0)), box(1.7, 0.03, 1.7, 0, 1.0, 0, 'golden', 0.008), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.76, 0.02, 0.76, 0.41 * x, 1.02, 0.41 * z, undefined, 0.006)))), { count: 5 }),
    ],
  },
  {
    slug: 'lifebuoy', title: 'Lifebuoy', category, article: 'Lifebuoy', tint: 'tomato', axis: 'z', view: [-40, 14],
    summary: 'The simplest rescue there is: something that floats, and a rope.',
    what: 'A ring made to be thrown to a person in the water, to keep them afloat. Some carry a light that sea water switches on.',
    parts: [
      p('Foam core', 'foam', 'Full of tiny closed bubbles, so it floats even when it is torn.', () => facing(lathe(Array.from({ length: 24 }, (_, i): Point => { const a = (i / 24) * Math.PI * 2; return [1.1 + 0.29 * Math.cos(a), 0.29 * Math.sin(a)]; })))),
      p('Shell', 'orange', 'A tough skin in a colour that shows up at sea. It is drawn cut open here.', () => facing(lathe([...Array.from({ length: 25 }, (_, i): Point => { const a = (i / 24) * Math.PI * 2; return [1.1 + 0.34 * Math.cos(a), 0.34 * Math.sin(a)]; }), ...Array.from({ length: 25 }, (_, i): Point => { const a = -(i / 24) * Math.PI * 2; return [1.1 + 0.3 * Math.cos(a), 0.3 * Math.sin(a)]; })], undefined, OPEN))),
      p('Reflective bands', 'white', 'Shine back at a searchlight.', () => facing(many(4, (i) => { const a = i * H + 0.78; return at(turn(pipe(0.36, 0.335, -0.13, 0.13), H, 0, a), 1.1 * Math.cos(a), 0, 1.1 * Math.sin(a)); })), { count: 4 }),
      p('Grab rope', 'blue', 'Gives cold hands something to hold.', () => facing(wire(Array.from({ length: 32 }, (_, i): [number, number, number] => { const a = (i / 32) * Math.PI * 2; const r = 1.62 + 0.13 * Math.cos(4 * a); return [r * Math.cos(a + 0.785), 0, r * Math.sin(a + 0.785)]; }), 0.035, undefined, true))),
    ],
  },
] satisfies Thing[];
