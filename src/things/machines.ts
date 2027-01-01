import * as THREE from 'three';
import {
  around, at, ball, board, box, circle, coil, disc, facing, gear, group, holed, LAID, lathe, lying,
  many, ngon, OPEN, type Point, part as p, panel, pipe, plate, poly, ring, rod, soft, spin,
  type Thing, turn, wire, X, Y, Z,
} from './kit';

const category = 'Mechanical Engineering';
const make = 'Manufacturing';
const electric = 'Electrical Engineering';
const chips = 'Electronics and Computing';
/** A hexagon nut or bolt head along the vertical. */
const hex = (r: number, y0: number, y1: number) => plate(ngon(6, r), y0, y1, undefined, 0.01);
const flange = (x: number, dir: number) => lying(group(pipe(0.62, 0.33, x, x + dir * 0.14), around(6, () => at(hex(0.07, 0, 0.05), 0.48, Math.max(x, x + dir * 0.14), 0), 'steel')));

export default [
  {
    slug: 'desktop-3d-printer', title: '3D printer', category: make, article: 'Fused filament fabrication', tint: 'orange', axis: 'y', view: [32, 18],
    summary: 'A hot glue gun with perfect aim, drawing one thin layer on top of another.',
    what: 'A machine that builds objects out of a continuous plastic filament, melted and laid down in layers.',
    parts: [
      p('Base', 'black', 'Holds the electronics and the power supply.', () => group(box(2.4, 0.3, 2.1, 0, -1.45, 0, undefined, 0.05), box(0.5, 0.18, 0.02, 0.7, -1.44, 1.06, 'screen', 0.004))),
      p('Bed', 'steel', 'Warm, so the first layer sticks. It moves back and forth.', () => box(1.6, 0.08, 1.6, 0, -1.12, 0, undefined, 0.02)),
      p('Print', 'orange', 'Look closely and you can see the layers.', () => many(14, (i) => { const r = 0.42 - 0.12 * Math.sin((i / 13) * Math.PI); return ring(r, 0.04, -1.03 + i * 0.066); })),
      p('Frame', 'blue', 'Must be stiff. If it shakes, the print shows it.', () => group(...[-1.1, 1.1].map((x) => box(0.16, 2.7, 0.16, x, 0.06, -0.55, undefined, 0.02)), box(2.36, 0.16, 0.16, 0, 1.5, -0.55, undefined, 0.02)), { to: [0, 0.6, -0.9] }),
      p('Print head', 'red', 'Melts the filament and pushes it out through a tiny hole.', () => group(box(0.4, 0.36, 0.34, 0, 0.32, 0, undefined, 0.04), lathe([[0.02, -0.1], [0.05, -0.1], [0.12, 0.02], [0.12, 0.13], [0, 0.13]], 'golden'), ...[0.22, 0.42].map((y) => rod([-1.0, y, -0.36], [1.0, y, -0.36], 0.035, 'steel')), box(0.2, 0.3, 0.16, 0, 0.32, -0.26, 'black', 0.02))),
      p('Filament', 'orange', 'Plastic thread, wound on a spool.', () => group(at(lying(group(ring(0.3, 0.09, 0), ring(0.3, 0.09, 0.13), ring(0.3, 0.09, -0.13), pipe(0.52, 0.1, 0.23, 0.26, 'black'), pipe(0.52, 0.1, -0.26, -0.23, 'black'), pipe(0.2, 0.1, -0.22, 0.22, 'black'))), 0, 2.15, -0.55), wire([[0.1, 1.82, -0.35], [0.1, 1.5, -0.1], [0.02, 1.0, 0], [0, 0.52, 0]], 0.02))),
    ],
  },
  {
    slug: 'sand-casting', title: 'Sand casting', category: make, article: 'Sand casting', tint: 'cream', axis: 'y', view: [32, 20],
    summary: 'Press a shape into sand, pour in metal, break the sand away.',
    what: 'A metal casting process that uses sand as the material of the mould.',
    parts: (() => {
      const frame = (y0: number, y1: number) => plate(holed(panel(2.7, 1.8, 0.05), panel(2.5, 1.6, 0.03)), y0, y1);
      return [
        p('Drag', 'wood', 'The lower half of the box.', () => frame(-0.95, -0.02)),
        p('Lower sand', 'sand', 'Damp and packed hard, so it keeps the shape.', () => group(plate(panel(2.48, 1.58, 0.03), -0.94, -0.42), plate(holed(panel(2.48, 1.58, 0.03), circle(0.66, -0.35, 0)), -0.42, -0.02))),
        p('Casting', 'steel', 'What you came for. The metal cools to the shape of the hole.', () => at(group(lathe([[0.18, -0.4], [0.64, -0.4], [0.64, -0.05], [0.4, -0.05], [0.4, 0.3], [0.18, 0.3]]), around(5, () => at(disc(0.06, -0.04, 0.0), 0.52, 0, 0))), -0.35, 0, 0)),
        p('Upper sand', 'sand', 'Holds the hole for pouring and the hole for the air to leave.', () => plate(holed(panel(2.48, 1.58, 0.03), circle(0.43, -0.35, 0), circle(0.13, 0.85, 0)), 0.02, 0.92)),
        p('Cope', 'wood', 'The upper half. It lifts off to take the pattern out.', () => frame(0.02, 0.95)),
        p('Molten metal', 'lava', 'Poured in here until it shows at the other side.', () => at(lathe([[0, 0.03], [0.1, 0.03], [0.11, 0.9], [0.3, 1.15], [0.3, 1.2], [0, 1.2]]), 0.85, 0, 0)),
      ];
    })(),
  },
  {
    slug: 'injection-moulding', title: 'Injection moulding', category: make, article: 'Injection moulding', tint: 'mint', axis: 'x', view: [28, 18],
    summary: 'Melt it, squirt it, cool it, drop it. Then do it again thousands of times.',
    what: 'A process that makes parts by injecting molten material into a mould.',
    parts: [
      p('Hopper', 'yellow', 'Full of plastic pellets, which fall in by their own weight.', () => at(lathe([[0.1, 0.42], [0.14, 0.42], [0.14, 0.62], [0.5, 1.15], [0.5, 1.35], [0.46, 1.35], [0.46, 1.17], [0.1, 0.64]]), -1.7, 0, 0), { to: [-0.6, 0.6, 0] }),
      p('Screw', 'steel', 'Turns to drag the pellets forward, then pushes like a plunger.', () => lying(group(disc(0.13, -2.4, 0.1), coil(0.19, -2.0, 0.05, 9, 0.055), lathe([[0, 0.1], [0.13, 0.1], [0, 0.3]])))),
      p('Heated barrel', 'red', 'Melts the plastic on its way through.', () => lying(group(lathe([[0.27, -2.1], [0.4, -2.1], [0.4, 0.3], [0.1, 0.55], [0.04, 0.55], [0.04, 0.47], [0.27, 0.22]], undefined, LAID), ...[-1.1, -0.6, -0.1].map((y) => pipe(0.46, 0.41, y - 0.14, y + 0.14, 'golden', LAID))))),
      p('Fixed half', 'steel', 'Bolted in place, with a small hole for the plastic to enter.', () => turn(board(holed(panel(1.7, 1.7, 0.05), circle(0.06)), 0.58, 0.98), 0, Math.PI / 2, 0)),
      p('Part', 'green', 'A cup, still warm.', () => lying(lathe([[0, 1.0], [0.46, 1.0], [0.6, 1.62], [0.62, 1.62], [0.62, 1.66], [0.55, 1.66], [0.4, 1.08], [0, 1.08]]))),
      p('Moving half', 'blue', 'Slides back when the part is cool, and pins push the part off.', () => group(turn(board(panel(1.7, 1.7, 0.05), 1.7, 2.1), 0, Math.PI / 2, 0), lying(lathe([[0, 1.1], [0.38, 1.1], [0.52, 1.69], [0, 1.69]])), ...[[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([y, z]) => rod([1.4, y, z], [1.69, y, z], 0.06, 'steel')))),
    ],
  },
  {
    slug: 'vise', title: 'Vise', category: 'Carpentry and Tools', article: 'Vise', tint: 'tomato', axis: 'x', view: [32, 20],
    summary: 'A third hand, and a much stronger one than the two you have.',
    what: 'A mechanical tool that holds an object still between two parallel jaws, one fixed and one moved by a screw.',
    parts: [
      p('Fixed jaw', 'blue', 'Bolted to the bench.', () => group(board(poly([[-1.35, -0.75], [0.0, -0.75], [0.0, -0.4], [-0.28, -0.3], [-0.28, 0.65], [-0.95, 0.65], [-1.1, 0.1]]), -0.5, 0.5, undefined, 0.05), plate(panel(1.9, 1.5, 0.3, -0.6, 0), -0.95, -0.76))),
      p('Jaw plates', 'steel', 'Rough, to grip. They can be replaced when they wear.', () => group(box(0.09, 0.36, 1.2, -0.22, 0.46, 0, undefined, 0.01), box(0.09, 0.36, 1.2, 0.37, 0.46, 0, undefined, 0.01)), { to: [0, 0.9, 0] }),
      p('Workpiece', 'wood', 'Cannot turn or slide while you work on it.', () => box(0.46, 0.7, 0.5, 0.075, 0.72, 0, undefined, 0.02), { to: [0, 1.5, 0] }),
      p('Moving jaw', 'blue', 'Slides on a straight bar, so the jaws stay parallel.', () => board(poly([[0.43, 0.65], [0.43, -0.32], [0.1, -0.36], [0.1, -0.7], [1.5, -0.7], [1.5, -0.3], [0.95, 0.1], [0.85, 0.65]]), -0.42, 0.42, undefined, 0.05)),
      p('Screw', 'steel', 'One full turn moves the jaw only a little, but with great force.', () => group(rod([1.5, -0.5, 0], [2.1, -0.5, 0], 0.11), at(lying(pipe(0.2, 0.05, 0, 0.22)), 1.95, -0.5, 0)), { to: [1.0, 0, 0] }),
      p('Handle', 'steel', 'Longer means stronger.', () => group(rod([2.06, -1.3, 0.0], [2.06, 0.3, 0.0], 0.055), at(ball(0.1), 2.06, -1.32, 0), at(ball(0.1), 2.06, 0.32, 0)), { to: [1.9, 0, 0] }),
    ],
  },
  {
    slug: 'micrometer', title: 'Micrometer', category: 'Carpentry and Tools', article: 'Micrometer (device)', tint: 'sky', axis: 'x', view: [22, 16],
    summary: 'A screw so exact that its turns can be used as a ruler.',
    what: 'A device with a calibrated screw, for the accurate measurement of the size of small things.',
    parts: [
      p('Frame', 'blue', 'A stiff C shape. It must not bend, or the reading is wrong.', () => board(holed(new THREE.Shape(new THREE.EllipseCurve(0, 0, 1.15, 1.05, Math.PI * 0.93, Math.PI * 2.07, false, 0).getPoints(40).concat(new THREE.EllipseCurve(0, 0.12, 0.8, 0.75, Math.PI * 2.0, Math.PI * 1.0, true, 0).getPoints(40)))), -0.13, 0.13, undefined, 0.04)),
      p('Anvil', 'steel', 'The fixed end that the object rests against.', () => rod([-0.95, 0.16, 0], [-0.32, 0.16, 0], 0.1)),
      p('Object', 'golden', 'Here, a ball from a bearing.', () => at(ball(0.21), -0.105, 0.16, 0), { to: [0, 0.9, 0] }),
      p('Spindle', 'steel', 'Moves forward as the screw turns.', () => rod([0.11, 0.16, 0], [1.5, 0.16, 0], 0.095)),
      p('Sleeve', 'white', 'Marked with whole steps.', () => at(lying(group(pipe(0.19, 0.11, 1.1, 1.75), many(9, (i) => at(turn(ring(0.192, 0.006, 0), 0), 0, 1.16 + i * 0.065, 0), 'black'))), 0, 0.16, 0)),
      p('Thimble', 'steel', 'Marked with the parts of a step. Turn it and read both.', () => at(lying(group(lathe([[0.2, 1.62], [0.24, 1.62], [0.29, 1.8], [0.29, 2.4], [0.1, 2.4], [0.1, 1.8], [0.2, 1.8]]), around(24, () => rod([0.275, 1.83, 0], [0.275, 2.36, 0], 0.022)))), 0, 0.16, 0)),
      p('Ratchet', 'black', 'Slips at a light touch, so nobody can squeeze too hard.', () => at(lying(group(disc(0.13, 2.42, 2.72), around(12, () => rod([0.13, 2.46, 0], [0.13, 2.7, 0], 0.018)))), 0, 0.16, 0)),
    ],
  },
  {
    slug: 'piston', title: 'Piston', category, article: 'Piston', tint: 'tomato', axis: 'y', view: [32, 14],
    summary: 'It goes up and down so that something else can go round and round.',
    what: 'The moving part inside a cylinder, made gas-tight by its rings. Engines, pumps and compressors all use pistons.',
    motion: {
      title: 'Run', room: 0.3,
      text: 'The big end of the rod goes round with the crankshaft, which is not drawn. The small end can only go up and down, because the piston is held by the cylinder.',
      move: (part, t, amount) => {
        // The throw of the crank and the length of the rod. At rest the piston is at the top.
        const r = 0.42 * amount;
        const x = r * Math.sin(t * 3);
        const drop = r * Math.cos(t * 3) - r;
        const lean = Math.asin(x / 1.94);
        for (const id of ['rod-cap', 'connecting-rod']) spin(part(id), Z, lean, [0, -1.44, 0]).position.add({ x, y: drop, z: 0 });
        const slide = drop + 1.94 * (Math.cos(lean) - 1);
        for (const id of ['pin', 'piston', 'rings']) spin(part(id), Y, 0).position.y += slide;
        return 'Going round at the bottom, up and down at the top.';
      },
    },
    parts: [
      p('Rod cap', 'steel', 'Bolts on from below and closes round the crankshaft.', () => at(turn(facing(pipe(0.55, 0.38, -0.17, 0.17, undefined, [Math.PI * 0.5, Math.PI * 1.5])), 0, 0, -Math.PI / 2), 0, -1.45, 0)),
      p('Connecting rod', 'steel', 'Turns a straight push into a turn of the crank.', () => group(at(turn(facing(pipe(0.55, 0.38, -0.17, 0.17, undefined, [-Math.PI * 0.5, Math.PI * 0.5])), 0, 0, -Math.PI / 2), 0, -1.43, 0), board(poly([[-0.24, -0.97], [0.24, -0.97], [0.13, 0.3], [-0.13, 0.3]]), -0.09, 0.09), at(facing(pipe(0.27, 0.165, -0.16, 0.16)), 0, 0.5, 0))),
      p('Pin', 'golden', 'Joins the rod to the piston, and lets it swing.', () => at(facing(pipe(0.155, 0.08, -0.72, 0.72)), 0, 0.5, 0), { to: [0, 0.5, 1.5] }),
      p('Piston', 'aluminium', 'Pushed down by the burning gas. It is drawn cut open here.', () => lathe([[0.62, 0.05], [0.8, 0.05], [0.8, 0.85], [0.74, 0.85], [0.74, 0.95], [0.8, 0.95], [0.8, 1.03], [0.74, 1.03], [0.74, 1.13], [0.8, 1.13], [0.8, 1.3], [0, 1.3], [0, 1.05], [0.62, 0.9]], undefined, OPEN)),
      p('Rings', 'black', 'They spring out against the wall, so no gas gets past.', () => many(2, (i) => pipe(0.83, 0.75, i ? 1.04 : 0.86, i ? 1.12 : 0.94, undefined, [Math.PI * 0.02, Math.PI * 1.98])), { count: 2 }),
    ],
  },
  {
    slug: 'clutch', title: 'Clutch', category, article: 'Clutch', tint: 'cobalt', axis: 'x', view: [38, 18],
    summary: 'It lets the engine keep turning while the car stands still.',
    what: 'A device that lets an output shaft be disconnected from a rotating input shaft.',
    parts: [
      p('Flywheel', 'steel', 'Turns with the engine, all the time.', () => lying(group(pipe(1.3, 0.2, -1.0, -0.72), around(40, () => box(0.08, 0.2, 0.1, 1.33, -0.86, 0, undefined, 0.005))))),
      p('Friction disc', 'orange', 'Squeezed between the two plates, it has to turn with them.', () => lying(group(pipe(1.05, 0.68, -0.69, -0.58), pipe(0.67, 0.4, -0.66, -0.61, 'steel'), many(4, (i) => { const a = (i * Math.PI) / 2; return at(turn(coil(0.075, -0.13, 0.13, 5, 0.02), Math.PI / 2, 0, a), 0.53 * Math.cos(a), -0.635, 0.53 * Math.sin(a)); }, 'golden'), pipe(0.39, 0.16, -0.7, -0.45, 'steel')))),
      p('Pressure plate', 'steel', 'Pushes the disc against the flywheel.', () => lying(pipe(1.08, 0.66, -0.55, -0.36))),
      p('Diaphragm spring', 'black', 'Press the middle and the outside lets go.', () => lying(group(around(18, () => many(1, () => turn(plate(poly([[0.3, -0.03], [0.62, -0.075], [1.0, -0.13], [1.0, 0.13], [0.62, 0.075], [0.3, 0.03]]), 0, 0.035), 0, 0, 0.16))).translateY(-0.36)))),
      p('Cover', 'blue', 'Bolted to the flywheel, so it all turns together.', () => lying(lathe([[0.72, -0.05], [1.12, -0.05], [1.12, -0.62], [1.28, -0.62], [1.28, -0.68], [1.17, -0.68], [1.17, 0.0], [0.72, 0.0]], undefined, LAID))),
      p('Release bearing', 'golden', 'Your foot moves this. It presses the middle of the spring.', () => lying(pipe(0.4, 0.22, 0.05, 0.3))),
      p('Output shaft', 'steel', 'Goes to the gearbox.', () => lying(group(disc(0.145, -0.6, 1.5), around(10, () => rod([0.145, -0.58, 0], [0.145, -0.42, 0], 0.012))))),
    ],
  },
  {
    slug: 'gate-valve', title: 'Gate valve', category, article: 'Gate valve', tint: 'leaf', axis: 'y', view: [34, 16],
    summary: 'A small door in a pipe. Turn the wheel and the door goes up.',
    what: 'A valve that opens by lifting a barrier, called a gate, out of the path of the fluid.',
    parts: [
      p('Body', 'blue', 'Bolts into the pipe. Its front is drawn cut open here.', () => group(lying(pipe(0.46, 0.33, -1.0, 1.0, undefined, LAID)), flange(-1.14, 1), flange(1.0, 1), at(pipe(0.44, 0.3, 0.44, 0.92, undefined, OPEN), 0, 0, 0))),
      p('Gate', 'golden', 'Down, it closes the pipe. Up, it is completely out of the way.', () => at(turn(board(holed(panel(0.52, 0.62, 0.2)), -0.08, 0.08, undefined, 0.02), 0, Math.PI / 2, 0), 0, 0.12, 0)),
      p('Stem', 'steel', 'A screw. Turning it lifts the gate.', () => group(disc(0.055, 0.44, 1.95), many(18, (i) => ring(0.056, 0.016, 0.62 + i * 0.05)))),
      p('Bonnet', 'blue', 'The lid of the valve.', () => group(pipe(0.62, 0.09, 0.93, 1.07), lathe([[0.09, 1.07], [0.36, 1.07], [0.2, 1.35], [0.2, 1.5], [0.09, 1.5]]), around(6, () => at(hex(0.07, 0, 0.06), 0.5, 1.07, 0), 'steel'))),
      p('Handwheel', 'red', 'Many turns from closed to open, so it never slams.', () => group(ring(0.62, 0.065, 1.78), around(5, () => rod([0.12, 1.78, 0], [0.6, 1.78, 0], 0.035)), pipe(0.15, 0.06, 1.7, 1.86))),
    ],
  },
  {
    slug: 'ball-valve', title: 'Ball valve', category, article: 'Ball valve', tint: 'sky', axis: 'x', view: [34, 18],
    summary: 'A quarter turn, and the hole in the ball no longer lines up with the pipe.',
    what: 'A valve that controls flow with a ball that has a hole through the middle.',
    parts: [
      p('Left end', 'brass', 'Screws on to the pipe.', () => lying(group(lathe([[0.3, -1.35], [0.52, -1.35], [0.52, -0.95], [0.66, -0.9], [0.66, -0.6], [0.3, -0.6]], undefined, LAID)))),
      p('Left seat', 'white', 'A soft ring that seals against the ball.', () => lying(lathe([[0.31, -0.57], [0.5, -0.57], [0.5, -0.33], [0.42, -0.32], [0.31, -0.45]]))),
      p('Ball', 'steel', 'Open now: the hole points along the pipe.', () => group(turn(lathe([...Array.from({ length: 21 }, (_, i): Point => { const a = -1.0 + (i / 20) * 2.0; return [0.5 * Math.cos(a), 0.5 * Math.sin(a)]; }).filter(([r]) => r >= 0.27), [0.27, 0.42], [0.27, -0.42]]), 0, 0, Math.PI / 2))),
      p('Right seat', 'white', 'The pressure of the water pushes the ball against it.', () => lying(lathe([[0.31, 0.57], [0.31, 0.45], [0.42, 0.32], [0.5, 0.33], [0.5, 0.57]]))),
      p('Body', 'brass', 'Holds the ball between the two seats.', () => lying(lathe([[0.54, -0.58], [0.68, -0.58], [0.68, 0.72], [0.52, 0.95], [0.52, 1.35], [0.3, 1.35], [0.3, 0.6], [0.54, 0.6]], undefined, LAID))),
      p('Handle', 'red', 'In line with the pipe means open. Across means closed.', () => group(rod([0, 0.51, 0], [0, 0.98, 0], 0.09, 'steel'), box(1.7, 0.07, 0.24, 0.62, 1.0, 0, undefined, 0.02), at(hex(0.13, 0, 0.09), 0, 1.05, 0)), { to: [0, 0.8, 0] }),
    ],
  },
  {
    slug: 'centrifugal-pump', title: 'Centrifugal pump', category, article: 'Centrifugal pump', tint: 'cobalt', axis: 'z', view: [-36, 18],
    summary: 'Water comes in at the middle and gets thrown out at the edge.',
    what: 'A pump that moves fluid by turning the energy of rotation into flow.',
    parts: [
      p('Motor', 'green', 'Spins the shaft.', () => group(facing(disc(0.62, -1.9, -0.75)), facing(around(28, () => box(0.08, 1.0, 0.03, 0.65, -1.3, 0, undefined, 0.004))), facing(disc(0.1, -0.75, 0.02, 'steel')))),
      p('Back plate', 'steel', 'Closes the housing, with a seal round the shaft.', () => facing(pipe(1.12, 0.12, -0.52, -0.4))),
      p('Impeller', 'golden', 'Its curved vanes throw the water outwards.', () => group(facing(pipe(0.82, 0.1, -0.32, -0.24)), facing(lathe([[0, -0.23], [0.2, -0.23], [0.12, 0.05], [0, 0.08]])), ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return at(facing(turn(plate(new THREE.Shape([...Array.from({ length: 12 }, (_, k) => { const t = k / 11; const r = 0.22 + 0.58 * t; const b = a - t * 1.1; return new THREE.Vector2(r * Math.cos(b), r * Math.sin(b)); }), ...Array.from({ length: 12 }, (_, k) => { const t = 1 - k / 11; const r = 0.22 + 0.58 * t; const b = a - t * 1.1 + 0.05 / r; return new THREE.Vector2(r * Math.cos(b), r * Math.sin(b)); })]), -0.235, 0.0), 0)), 0, 0, 0); }))),
      p('Housing', 'blue', 'Widens towards the exit, so speed turns into pressure.', () => group(facing(pipe(1.12, 1.0, -0.39, 0.12)), facing(pipe(1.12, 0.36, 0.13, 0.22)), group(pipe(0.26, 0.2, 1.08, 1.75), pipe(0.42, 0.2, 1.75, 1.86)).translateX(0.0))),
      p('Inlet', 'blue', 'Water is drawn in here.', () => facing(pipe(0.36, 0.28, 0.23, 0.7), pipe(0.55, 0.28, 0.7, 0.82))),
    ],
  },
  {
    slug: 'worm-drive', title: 'Worm drive', category, article: 'Worm drive', tint: 'mint', axis: 'y', view: [34, 18],
    summary: 'The screw can turn the wheel, but the wheel can hardly ever turn the screw.',
    what: 'A pair of gears in which a worm, shaped like a screw, meshes with a worm wheel.',
    motion: {
      title: 'Turn',
      text: 'The worm is a screw. Each turn slides its thread along by one tooth, and the wheel has to follow. The wheel has 30 teeth, so it turns slowly and pushes hard.',
      move: (part, t) => {
        const worm = t * 5;
        for (const id of ['worm', 'crank']) spin(part(id), X, worm, [0, 0.87, 0]);
        for (const id of ['worm-wheel', 'wheel-shaft']) spin(part(id), Z, -worm / 30);
        return 'It takes 30 turns of the worm to turn the wheel once.';
      },
    },
    parts: [
      p('Wheel shaft', 'steel', 'Turns slowly, with a lot of force.', () => at(facing(disc(0.16, -0.8, 0.8)), 0, -0.55, 0)),
      p('Worm wheel', 'golden', 'Moves on by one tooth for each turn of the worm.', () => at(board(holed(gear(30, 0.93, 0.13), circle(0.17), ...Array.from({ length: 5 }, (_, i) => circle(0.17, 0.55 * Math.cos(i * 1.2566), 0.55 * Math.sin(i * 1.2566)))), -0.24, 0.24), 0, -0.55, 0)),
      p('Worm', 'steel', 'A screw thread in place of teeth.', () => at(lying(group(disc(0.24, -0.78, 0.78), coil(0.27, -0.72, 0.72, 7, 0.055), disc(0.12, -1.6, 1.4))), 0, 0.87, 0)),
      p('Bearings', 'blue', 'Take the strong sideways push of the worm.', () => many(2, (i) => at(turn(pipe(0.34, 0.13, -0.12, 0.12), 0, 0, Math.PI / 2), i ? 1.05 : -1.05, 0.87, 0)), { count: 2 }),
      p('Crank', 'red', 'Turn it fast and easily.', () => group(rod([-1.6, 0.87, 0], [-1.6, 0.35, 0], 0.07), rod([-1.6, 0.35, 0], [-2.0, 0.35, 0], 0.08)), { to: [-0.8, 0.9, 0] }),
    ],
  },
  {
    slug: 'roller-chain', title: 'Roller chain', category, article: 'Roller chain', tint: 'orange', axis: 'z', view: [-32, 22],
    summary: 'More than a hundred tiny joints that pull a bicycle along.',
    what: 'A chain of short rollers held together by side links, used to carry mechanical power.',
    parts: (() => {
      const link = (x: number) => { const s = new THREE.Shape(); s.absarc(x - 0.4, 0, 0.3, Math.PI * 0.3, Math.PI * 1.7, false); s.absarc(x + 0.4, 0, 0.3, Math.PI * 1.3, Math.PI * 0.7, false); return holed(s, circle(0.1, x - 0.4, 0), circle(0.1, x + 0.4, 0)); };
      const row = (xs: number[], z0: number, z1: number) => group(...xs.map((x) => board(link(x), z0, z1)));
      return [
        p('Back outer plates', 'steel', 'Hold the pins.', () => row([-0.8, 0.8], -0.5, -0.41)),
        p('Back inner plates', 'golden', 'Sit between the outer plates, so the chain can bend.', () => row([-1.6, 0, 1.6], -0.4, -0.31)),
        p('Rollers', 'steel', 'Turn as they meet the teeth, which means less wear.', () => many(6, (i) => at(turn(pipe(0.22, 0.12, -0.29, 0.29), Math.PI / 2), -2 + i * 0.8, 0, 0)), { count: 6 }),
        p('Front inner plates', 'golden', 'Linked to the back ones by short tubes.', () => row([-1.6, 0, 1.6], 0.31, 0.4)),
        p('Front outer plates', 'steel', 'The pull passes from link to link through the pins.', () => row([-0.8, 0.8], 0.41, 0.5)),
        p('Pins', 'black', 'Each joint turns round one of these.', () => many(4, (i) => at(turn(disc(0.09, -0.56, 0.56), Math.PI / 2), [-1.2, -0.4, 0.4, 1.2][i], 0, 0)), { count: 4 }),
      ];
    })(),
  },
  {
    slug: 'universal-joint', title: 'Universal joint', category, article: 'Universal joint', tint: 'lilac', axis: 'x', view: [26, 20],
    summary: 'It carries a turning motion round a corner.',
    what: 'A joint that connects two rigid shafts that are at an angle to each other.',
    motion: {
      title: 'Turn',
      text: 'Each fork holds the cross by two of its four arms. As the shafts turn, the cross tilts to and fro between them, so one shaft can drive the other round a bend.',
      move: (part, t) => {
        const angle = t * 2;
        const out = new THREE.Vector3(Math.cos(0.32), -Math.sin(0.32), 0);
        // One pair of arms follows the input fork. The other is square to it and to the output shaft.
        const first = new THREE.Vector3(0, Math.cos(angle), Math.sin(angle));
        const second = out.clone().cross(first).normalize();
        const tilt = new THREE.Matrix4().makeBasis(first.clone().cross(second), first, second);
        spin(part('input-shaft'), X, angle);
        for (const id of ['cross', 'bearing-caps']) part(id).quaternion.setFromRotationMatrix(tilt);
        spin(part('output-shaft'), out, Math.atan2(out.dot(Z.clone().cross(second)), second.z));
        return 'The cross tilts, so the shafts can turn at an angle.';
      },
    },
    parts: (() => {
      const fork = () => [pipe(0.24, 0.12, 0.75, 1.9), disc(0.36, 0.62, 0.76)];
      const arms = (f: 'y' | 'z') => [-1, 1].map((s) => (f === 'y' ? box(0.13, 0.95, 0.42, s * 0.44, 0.24, 0, undefined, 0.05) : box(0.42, 0.95, 0.13, 0, 0.24, s * 0.44, undefined, 0.05)));
      const base = () => box(1.0, 0.16, 0.42, 0, 0.68, 0, undefined, 0.04);
      return [
        p('Input shaft', 'blue', 'Ends in a fork.', () => at(turn(group(...fork(), base(), ...arms('y')), 0, 0, Math.PI / 2), -0.02, 0, 0)),
        p('Cross', 'steel', 'Four short arms, so each fork can tilt on its own pair.', () => group(rod([0, -0.36, 0], [0, 0.36, 0], 0.11), rod([0, 0, -0.36], [0, 0, 0.36], 0.11), ball(0.19))),
        p('Bearing caps', 'golden', 'Let the cross turn freely in the forks.', () => many(4, (i) => { const a = (i * Math.PI) / 2; return at(turn(disc(0.15, 0.52, 0.6), a), 0, 0, 0); }), { count: 4, to: [0, 1.1, 0] }),
        p('Output shaft', 'red', 'Turns with the first shaft, at an angle.', () => group(turn(group(...fork(), turn(base(), 0, Math.PI / 2), ...arms('z')), 0, 0, -Math.PI / 2 - 0.32))),
      ];
    })(),
  },
  {
    slug: 'shock-absorber', title: 'Shock absorber', category, article: 'Shock absorber', tint: 'tomato', axis: 'y', view: [28, 10],
    summary: 'The spring takes the bump. The oil stops the bouncing.',
    what: 'A device that absorbs and damps shock by turning the energy of the bump into another form, usually heat.',
    parts: [
      p('Tube', 'black', 'Full of oil and closed at both ends. It is drawn cut open here.', () => group(pipe(0.34, 0.28, -1.4, 0.35, undefined, OPEN), disc(0.34, -1.5, -1.41), pipe(0.34, 0.09, 0.36, 0.44), at(facing(pipe(0.24, 0.12, -0.14, 0.14)), 0, -1.76, 0), pipe(0.62, 0.35, -0.95, -0.87, 'steel'))),
      p('Oil', 'orange', 'Thick. It can only squeeze slowly through small holes.', () => pipe(0.27, 0.09, -1.39, -0.62, undefined, OPEN)),
      p('Piston', 'golden', 'Has small holes in it, which make the oil slow it down.', () => plate(holed(circle(0.265), ...Array.from({ length: 6 }, (_, i) => circle(0.04, 0.17 * Math.cos(i * 1.047), 0.17 * Math.sin(i * 1.047)))), -0.6, -0.42)),
      p('Rod', 'steel', 'Moves in and out with the wheel.', () => group(disc(0.08, -0.41, 1.45), pipe(0.62, 0.09, 1.05, 1.13), at(facing(pipe(0.24, 0.12, -0.14, 0.14)), 0, 1.68, 0))),
      p('Spring', 'red', 'Carries the weight of the car, and takes up the bump.', () => coil(0.5, -0.8, 0.98, 7, 0.065), { to: [1.6, 0, 0] }),
    ],
  },
  {
    slug: 'turbocharger', title: 'Turbocharger', category, article: 'Turbocharger', tint: 'orange', axis: 'x', view: [34, 16],
    summary: 'It uses the exhaust to push more air into the engine.',
    what: 'A device that compresses the air going into an engine, driven by the flow of the exhaust gases.',
    motion: {
      title: 'Spin', show: ['turbine-wheel', 'shaft', 'compressor-wheel'],
      text: 'Exhaust gas blows through one wheel and spins it. The shaft carries that to the other wheel, which presses more air into the engine. A real one turns far faster than this.',
      move: (part, t) => {
        for (const id of ['turbine-wheel', 'shaft', 'compressor-wheel']) spin(part(id), X, t * 3);
        return 'One shaft, two wheels.';
      },
    },
    parts: (() => {
      const wheel = (dir: number, n: number) => () => lying(group(lathe([[0, dir * 0.45], [0.55, dir * 0.45], [0.55, dir * 0.5], [0.2, dir * 0.72], [0.12, dir * 1.0], [0, dir * 1.03]].map(([r, y]): Point => [r, y])), around(n, () => turn(board(poly([[0.1, dir * 0.52], [0.54, dir * 0.52], [0.54, dir * 0.58], [0.36, dir * 0.8], [0.36, dir * 0.98], [0.1, dir * 0.98]]), -0.014, 0.014), 0, 0.0, 0))));
      const snail = (dir: number) => group(turn(wire(Array.from({ length: 40 }, (_, i): [number, number, number] => { const a = (i / 39) * 5.6; return [0.82 * Math.cos(a), dir * 0.6, 0.82 * Math.sin(a)]; }), 0.24), 0, 0, -Math.PI / 2), lying(pipe(0.47, 0.4, dir * (dir > 0 ? 0.85 : 1.35), dir * (dir > 0 ? 1.35 : 0.85))));
      return [
        p('Turbine housing', 'brick', 'Hot exhaust goes round it and into the wheel.', () => snail(-1)),
        p('Turbine wheel', 'orange', 'Spun by the exhaust gas.', wheel(-1, 11)),
        p('Shaft', 'steel', 'Joins the two wheels, so they always turn together.', () => lying(disc(0.07, -0.44, 0.44))),
        p('Bearing housing', 'steel', 'Oil runs through it, to cool the shaft and keep it moving freely.', () => lying(group(lathe([[0.09, -0.38], [0.5, -0.38], [0.5, -0.3], [0.32, -0.22], [0.32, 0.22], [0.5, 0.3], [0.5, 0.38], [0.09, 0.38]], undefined, LAID)))),
        p('Compressor wheel', 'aluminium', 'Pulls in fresh air and throws it outwards.', wheel(1, 13)),
        p('Compressor housing', 'blue', 'Collects the squeezed air and sends it to the engine.', () => snail(1)),
      ];
    })(),
  },
  {
    slug: 'rack-and-pinion', title: 'Rack and pinion', category, article: 'Rack and pinion', tint: 'mint', axis: 'y', view: [24, 20],
    summary: 'A gear that rolls along a straight row of teeth. Your steering wheel uses one.',
    what: 'A round gear, the pinion, engages a flat one, the rack. Together they turn rotation into movement in a line.',
    motion: {
      title: 'Steer', room: 0.1,
      text: 'Teeth on the round gear push teeth on the flat one. Turn the shaft one way and the rack slides one way, turn it back and the rack comes back.',
      move: (part, t, amount) => {
        const angle = amount * Math.sin(t * 2);
        for (const id of ['pinion', 'shaft']) spin(part(id), Z, angle);
        spin(part('rack'), Y, 0).position.x += 0.8 * angle;
        return 'Turning becomes sliding.';
      },
    },
    parts: [
      p('Guide', 'black', 'Keeps the rack straight.', () => group(box(2.2, 0.12, 0.8, 0, -1.16, 0, undefined, 0.02), box(2.2, 0.3, 0.1, 0, -0.97, 0.35, undefined, 0.02), box(2.2, 0.3, 0.1, 0, -0.97, -0.35, undefined, 0.02))),
      p('Rack', 'golden', 'A gear unrolled into a line. It can only slide.', () => { const step = 0.3142; return board(poly([[-1.9, -1.08], [1.9, -1.08], ...Array.from({ length: 12 }, (_, i) => { const x = (5.5 - i) * step; return ([[0.36, 0], [0.17, 0.2], [-0.17, 0.2], [-0.36, 0]] as Point[]).map(([a, d]): Point => [x + a * step, -0.8 + d]); }).flat(), [-1.9, -0.8]]), -0.26, 0.26); }),
      p('Pinion', 'blue', 'Turn it, and the rack moves sideways.', () => at(turn(board(holed(gear(16, 0.7, 0.2), circle(0.16)), -0.26, 0.26), 0, 0, Math.PI / 2 + Math.PI / 16), 0, 0.14, 0)),
      p('Shaft', 'steel', 'Comes from the steering wheel, or from a motor.', () => at(facing(disc(0.15, -0.5, 1.3)), 0, 0.14, 0), { to: [0, 1.5, 0.9] }),
    ],
  },
  {
    slug: 'fuse', title: 'Fuse', category: electric, article: 'Fuse (electrical)', tint: 'sun', axis: 'x', view: [26, 16],
    summary: 'The weakest part of the circuit, on purpose.',
    what: 'A safety device that protects a circuit from too much current. Its main part is a strip of metal that melts.',
    parts: [
      p('Left cap', 'steel', 'Touches the holder, so the current can come in.', () => lying(lathe([[0, -1.75], [0.5, -1.75], [0.5, -1.05], [0.45, -1.05], [0.45, -1.67], [0, -1.67]]))),
      p('Melting wire', 'copper', 'When the current is too high, it melts and breaks the circuit.', () => wire([[-1.66, 0, 0], [-1.0, 0.03, 0], [0, -0.05, 0], [1.0, 0.03, 0], [1.66, 0, 0]], 0.022), { to: [0, 0.9, 0] }),
      p('Glass tube', 'glass', 'Keeps the hot metal in, and lets you see if it has blown.', () => lying(pipe(0.44, 0.36, -1.66, 1.66))),
      p('Right cap', 'steel', 'And here the current goes out.', () => lying(lathe([[0, 1.75], [0.5, 1.75], [0.5, 1.05], [0.45, 1.05], [0.45, 1.67], [0, 1.67]]))),
    ],
  },
  {
    slug: 'relay', title: 'Relay', category: electric, article: 'Relay', tint: 'cobalt', axis: 'y', view: [32, 18],
    summary: 'A small current pulls a lever that lets a big current through.',
    what: 'A switch that is operated by electricity.',
    parts: [
      p('Base', 'black', 'Carries the pins. The two circuits never touch.', () => group(plate(panel(2.4, 1.3, 0.06), -0.95, -0.78), ...[[-0.9, 0.35], [-0.9, -0.35], [0.95, 0.35], [0.95, -0.35], [0.5, 0]].map(([x, z]) => box(0.14, 0.4, 0.04, x, -1.16, z, 'golden', 0.005)))),
      p('Core', 'steel', 'Iron that becomes a magnet when current flows round it.', () => at(group(disc(0.17, -0.7, 0.46), disc(0.3, 0.46, 0.52), disc(0.4, -0.76, -0.71)), -0.45, 0, 0)),
      p('Coil', 'copper-wire', 'Thin wire, wound many times round the core.', () => at(coil(0.3, -0.62, 0.38, 14, 0.072), -0.45, 0, 0), { to: [0, 0.6, 0.0] }),
      p('Contacts', 'golden', 'Where the big current crosses.', () => group(box(0.1, 1.0, 0.3, 1.0, -0.26, 0, undefined, 0.01), box(0.45, 0.06, 0.3, 0.83, 0.25, 0, undefined, 0.01), at(disc(0.08, 0.28, 0.36, 'steel'), 0.7, 0, 0))),
      p('Lever', 'steel', 'Pulled down by the magnet, it closes the contacts.', () => group(at(turn(box(1.95, 0.07, 0.5, 0, 0, 0, undefined, 0.01), 0, 0, 0.05), -0.2, 0.66, 0), box(0.07, 1.36, 0.5, -1.05, -0.06, 0, undefined, 0.01), at(disc(0.08, 0.5, 0.63, 'golden'), 0.7, 0.03, 0))),
      p('Cover', 'plastic-clear', 'Keeps dust off the contacts.', () => group(plate(holed(panel(2.4, 1.3, 0.06), panel(2.3, 1.2, 0.04)), -0.77, 0.95), plate(panel(2.4, 1.3, 0.06), 0.955, 1.0))),
    ],
  },
  {
    slug: 'capacitor', title: 'Capacitor', category: chips, article: 'Electrolytic capacitor', tint: 'sky', axis: 'y', view: [30, 18],
    summary: 'Two long strips of foil, rolled up tight. It fills and empties in an instant.',
    what: 'An electrolytic capacitor stores electric charge. A very thin layer of oxide on the metal keeps its two sides apart.',
    parts: (() => {
      const roll = (phase: number, t: number) => { const pts = (d: number) => Array.from({ length: 140 }, (_, i) => { const a = (i / 139) * Math.PI * 8; const r = 0.14 + (0.44 * i) / 139 + d; return new THREE.Vector2(r * Math.cos(a + phase), r * Math.sin(a + phase)); }); return new THREE.Shape([...pts(0), ...pts(t).reverse()]); };
      return [
        p('Leads', 'steel', 'The long one is positive. It matters which way round you connect them.', () => group(rod([-0.24, -2.0, 0], [-0.24, -0.98, 0], 0.035), rod([0.24, -1.7, 0], [0.24, -0.98, 0], 0.035)), { count: 2 }),
        p('Seal', 'rubber', 'Keeps the liquid from drying out.', () => plate(holed(circle(0.62), circle(0.04, -0.24, 0), circle(0.04, 0.24, 0)), -1.2, -0.97)),
        p('Positive foil', 'golden', 'Its surface carries the thin oxide layer.', () => plate(roll(0, 0.022), -0.9, 0.85)),
        p('Negative foil', 'steel', 'Paper soaked in liquid keeps it apart from the other one.', () => plate(roll(Math.PI, 0.022), -0.9, 0.85)),
        p('Can', 'blue', 'Aluminium in a plastic sleeve. The stripe marks the negative side.', () => group(lathe([[0.63, -1.25], [0.7, -1.25], [0.7, 1.05], [0.6, 1.12], [0, 1.12], [0, 1.05], [0.63, 1.0]], undefined, OPEN), pipe(0.712, 0.7, -1.1, 0.95, 'white', [Math.PI * 1.1, Math.PI * 1.3]))),
      ];
    })(),
  },
  {
    slug: 'resistor', title: 'Resistor', category: chips, article: 'Resistor', tint: 'cream', axis: 'x', view: [24, 16],
    summary: 'It makes life harder for the current, by an exact amount. The stripes say how much.',
    what: 'An electronic part with two ends that resists the flow of current and turns some of it into heat.',
    parts: [
      p('Left lead', 'steel', 'Goes into the circuit board. It works either way round.', () => lying(group(disc(0.045, -2.4, -1.12), lathe([[0, -1.12], [0.37, -1.12], [0.37, -0.85], [0.34, -0.85], [0.34, -1.06], [0, -1.06]])))),
      p('Core', 'white', 'Ceramic, which does not conduct.', () => lying(disc(0.29, -1.05, 1.05))),
      p('Carbon film', 'black', 'Cut in a spiral, so the current has to take the long way.', () => lying(coil(0.305, -0.8, 0.8, 8, 0.028))),
      p('Coating', 'cream', 'Protects the film.', () => lying(lathe(soft([[0.39, -1.15], [0.5, -1.05], [0.52, -0.85], [0.44, -0.6], [0.44, 0.6], [0.52, 0.85], [0.5, 1.05], [0.39, 1.15]], 30).concat([[0.39, 1.14], [0.39, -1.14]]), undefined, LAID))),
      p('Stripes', 'red', 'A code. Each colour stands for a number.', () => lying(group(...(['red', 'blue', 'orange', 'golden'] as const).map((f, i) => pipe(0.475, 0.452, [-0.5, -0.2, 0.1, 0.5][i] - 0.07, [-0.5, -0.2, 0.1, 0.5][i] + 0.07, f, LAID)))), { count: 4 }),
      p('Right lead', 'steel', 'The same as the other one.', () => lying(group(disc(0.045, 1.12, 2.4), lathe([[0, 1.12], [0.37, 1.12], [0.37, 0.85], [0.34, 0.85], [0.34, 1.06], [0, 1.06]])))),
    ],
  },
  {
    slug: 'transistor', title: 'Transistor', category: chips, article: 'Transistor', tint: 'lilac', axis: 'y', view: [28, 14],
    summary: 'A tap for electricity. Billions of them, much smaller, run your phone.',
    what: 'A semiconductor device that amplifies or switches electrical signals. It is a building block of modern electronics.',
    parts: [
      p('Legs', 'steel', 'A small signal on one controls a larger current between the other two.', () => group(...[-0.42, 0, 0.42].map((x) => group(box(0.13, 1.5, 0.09, x, -1.45, 0, undefined, 0.01), box(0.24, 0.5, 0.09, x, -0.42, 0, undefined, 0.01)))), { count: 3 }),
      p('Chip', 'silicon', 'A crumb of silicon. This is the real transistor.', () => group(box(0.2, 0.2, 0.05, 0, -0.28, 0.075, undefined, 0.005)), { to: [0, 0, 0.6] }),
      p('Bond wires', 'gold', 'Finer than a hair. They join the chip to the legs.', () => group(...[-1, 1].map((s) => wire([[s * 0.06, -0.25, 0.11], [s * 0.2, -0.12, 0.24], [s * 0.42, -0.25, 0.055]], 0.012))), { count: 2, to: [0, 0, 1.1] }),
      p('Case', 'black', 'Plastic, with one flat side to show which leg is which.', () => { return plate(new THREE.Shape(Array.from({ length: 41 }, (_, i) => { const a = -0.5 + (i / 40) * (Math.PI + 1.0); return new THREE.Vector2(0.75 * Math.cos(a), 0.75 * Math.sin(a) - 0.05); })), -0.6, 0.75, undefined, 0.02); }),
    ],
  },
  {
    slug: 'potentiometer', title: 'Potentiometer', category: chips, article: 'Potentiometer', tint: 'tomato', axis: 'y', view: [34, 26],
    summary: 'A resistor with a sliding contact, turned by hand. Many volume knobs hide one.',
    what: 'A resistor with three terminals and a contact that slides or turns.',
    parts: [
      p('Base', 'black', 'Holds the three terminals.', () => group(disc(0.95, -0.75, -0.55), ...[-0.35, 0, 0.35].map((x) => box(0.16, 0.05, 0.75, x, -0.58, 1.2, 'golden', 0.01)))),
      p('Track', 'orange', 'A ring of resistance, with a gap in it.', () => pipe(0.82, 0.58, -0.54, -0.47, undefined, [Math.PI * 0.2, Math.PI * 1.8])),
      p('Wiper', 'golden', 'Slides along the track. Its place sets the voltage.', () => group(pipe(0.32, 0.12, -0.44, -0.36), rod([-0.2, -0.38, -0.2], [-0.5, -0.42, -0.48], 0.05))),
      p('Shaft', 'steel', 'Turns the wiper.', () => disc(0.115, -0.46, 1.05)),
      p('Housing', 'steel', 'Keeps dust away. The thread goes through the front panel.', () => group(lathe([[0.88, -0.54], [0.96, -0.54], [0.96, 0.02], [0.3, 0.02], [0.3, 0.42], [0.13, 0.42], [0.13, -0.05], [0.88, -0.05]], undefined, OPEN), many(6, (i) => ring(0.3, 0.018, 0.08 + i * 0.06)))),
      p('Knob', 'red', 'Yours to turn.', () => group(lathe([[0.12, 0.5], [0.62, 0.5], [0.56, 1.18], [0.5, 1.22], [0, 1.22], [0, 1.07], [0.12, 1.07]]), around(22, () => rod([0.62, 0.53, 0], [0.565, 1.15, 0], 0.025)), box(0.05, 0.02, 0.38, 0, 1.225, 0.3, 'white', 0.004))),
    ],
  },
  {
    slug: 'coaxial-cable', title: 'Coaxial cable', category: electric, article: 'Coaxial cable', tint: 'cobalt', axis: 'x', view: [28, 18],
    summary: 'A wire inside a tube. The tube keeps the signal in and the noise out.',
    what: 'A cable with a conductor in the centre, an insulating layer around it, and a conducting shield around both.',
    parts: [
      p('Inner conductor', 'copper', 'Carries the signal.', () => lying(disc(0.14, -2.0, 2.0))),
      p('Insulator', 'white', 'Keeps the wire exactly in the middle.', () => lying(pipe(0.46, 0.145, -2.0, 1.35))),
      p('Shield', 'copper-wire', 'Woven wire. It stops radio waves from getting in or out.', () => lying(group(pipe(0.49, 0.465, -2.0, 0.6), ...Array.from({ length: 10 }, (_, k) => wire(Array.from({ length: 36 }, (_, i): [number, number, number] => { const a = (k % 2 ? 1 : -1) * ((i / 35) * 7 + (Math.floor(k / 2) / 5) * Math.PI * 2); return [0.51 * Math.cos(a), -1.97 + (i / 35) * 2.55, 0.51 * Math.sin(a)]; }), 0.022))))),
      p('Jacket', 'black', 'Plastic, against water and wear.', () => lying(pipe(0.66, 0.54, -2.0, -0.3))),
    ],
  },
  {
    slug: 'optical-fibre', title: 'Optical fibre', category: electric, article: 'Optical fiber', tint: 'lilac', axis: 'x', view: [28, 18],
    summary: 'A thread of glass that carries your messages as flashes of light.',
    what: 'A flexible fibre of glass or plastic that carries light from one end to the other.',
    parts: [
      p('Core', 'light', 'The light travels in here. The real core is thinner than a hair.', () => lying(disc(0.12, -2.0, 2.1))),
      p('Cladding', 'glass', 'A different glass. It bounces the light back into the core.', () => lying(pipe(0.32, 0.125, -2.0, 1.45))),
      p('Coating', 'blue', 'A soft layer that keeps the glass from getting scratched.', () => lying(pipe(0.46, 0.33, -2.0, 0.8))),
      p('Strength fibres', 'yellow', 'Take the pull when the cable is laid, so the glass does not have to.', () => lying(around(26, () => rod([0.53, -2.0, 0], [0.53, 0.25, 0], 0.06)))),
      p('Jacket', 'orange', 'The tough outside.', () => lying(pipe(0.74, 0.605, -2.0, -0.4))),
    ],
  },
  {
    slug: 'vacuum-tube', title: 'Vacuum tube', category: chips, article: 'Vacuum tube', tint: 'orange', axis: 'y', view: [28, 14],
    summary: 'Before the transistor there was this: hot, fragile and beautiful.',
    what: 'A device that controls the flow of electrons through a vacuum, between electrodes with a voltage across them.',
    parts: [
      p('Base', 'black', 'The pins plug into a socket, so a dead tube is easy to change.', () => group(lathe([[0, -1.5], [0.5, -1.5], [0.56, -1.4], [0.56, -1.0], [0, -1.0]]), around(8, () => rod([0.36, -1.5, 0], [0.36, -1.78, 0], 0.045, 'steel')))),
      p('Cathode', 'lava', 'Heated until electrons boil off it.', () => group(disc(0.075, -0.6, 0.55), rod([0, -0.98, 0], [0, -0.62, 0], 0.03, 'steel'))),
      p('Grid', 'steel', 'A small voltage here lets many electrons pass, or none.', () => group(coil(0.19, -0.55, 0.5, 15, 0.014), rod([0.21, -0.98, 0], [0.21, 0.55, 0], 0.02), rod([-0.21, -0.98, 0], [-0.21, 0.55, 0], 0.02))),
      p('Anode', 'grey', 'Pulls the electrons across. It is drawn cut open here.', () => group(pipe(0.38, 0.34, -0.5, 0.45, undefined, OPEN), rod([-0.36, -0.98, -0.1], [-0.36, -0.5, -0.1], 0.02, 'steel'))),
      p('Spacers', 'white', 'Mica plates that hold everything in line.', () => group(pipe(0.46, 0.24, 0.56, 0.6), pipe(0.46, 0.24, -0.66, -0.62))),
      p('Glass envelope', 'glass', 'Holds the vacuum. Air would get in the way of the electrons.', () => lathe([...soft([[0.5, -0.98], [0.54, -0.8], [0.54, 0.75], [0.4, 1.12], [0.1, 1.25], [0, 1.4]], 36), ...soft([[0, 1.3], [0.08, 1.2], [0.36, 1.06], [0.5, 0.74], [0.5, -0.8], [0.46, -0.98]], 36)])),
    ],
  },
] satisfies Thing[];
