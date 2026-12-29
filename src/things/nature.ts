import {
  around, at, ball, block, board, chance, disc, group, lathe, many, OPEN, type Point, part as p, poly, ring, rod, shell,
  soft, type Thing, turn, wire,
} from './kit';

const category = 'Biology and Anatomy';
const cut: [number, number] = [34, 16];
/** An egg or pear outline: wider below the middle when k is positive. */
const drop = (r: number, h: number, k: number): Point[] =>
  Array.from({ length: 33 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 32) * Math.PI;
    return [Math.max(0, r * Math.cos(a) * (1 - k * Math.sin(a))), h * Math.sin(a)];
  });
const hollow = (r: number, h: number, k: number, t: number) => [
  ...drop(r, h, k),
  ...drop(r - t, h - t, k).reverse(),
];
const petal = (l: number, w: number) => poly([[0, 0], [w * 0.7, l * 0.35], [w, l * 0.68], [w * 0.6, l * 0.95], [0, l], [-w * 0.6, l * 0.95], [-w, l * 0.68], [-w * 0.7, l * 0.35]]);

export default [
  {
    slug: 'egg', title: 'Egg', category, article: 'Egg', tint: 'sky', axis: 'x', view: cut,
    summary: 'A sealed container that feeds and shelters one new animal until it can manage alone.',
    what: 'A vessel in which an embryo grows until it can live on its own. This one is modelled on a bird egg, with a hard shell.',
    parts: [
      p('Shell', 'bread', 'A hard outer wall. Its arch shape spreads a push from outside over the whole surface.', () => lathe(hollow(1.05, 1.4, 0.16, 0.05), undefined, OPEN)),
      p('Membrane', 'white', 'A thin skin inside the shell that helps to keep microbes out.', () => lathe(hollow(0.99, 1.34, 0.16, 0.03), undefined, OPEN)),
      p('Egg white', 'cream', 'Mostly water and protein. It cushions the yolk and feeds the embryo.', () => lathe(drop(0.95, 1.2, 0.16), undefined, OPEN)),
      p('Yolk', 'yellow', 'The main food store for the embryo as it grows.', () => ball(0.55)),
    ],
  },
  {
    slug: 'avocado', title: 'Avocado', category, article: 'Avocado', tint: 'pink', axis: 'x', view: cut,
    summary: 'A fruit with rich, buttery flesh wrapped around one very large seed.',
    what: 'The fruit of an evergreen tree in the laurel family. Botanically it is a large berry with a single seed.',
    parts: [
      p('Skin', 'leaf', 'A tough cover that protects the soft flesh.', () => group(lathe(hollow(1.05, 1.45, 0.34, 0.05), undefined, OPEN), rod([0, 1.4, 0], [0.05, 1.62, 0], 0.06, 'wood'))),
      p('Flesh', 'yellow', 'Soft and full of fat, which rewards the animals that carry the seed away.', () => lathe(hollow(0.99, 1.38, 0.34, 0.46), undefined, OPEN)),
      p('Seed', 'wood', 'Holds the start of a new tree and enough food for its first weeks.', () => at(ball(0.52, undefined, 1, 1.1, 1), 0, -0.3, 0)),
    ],
  },
  {
    slug: 'coconut', title: 'Coconut', category, article: 'Coconut', tint: 'leaf', axis: 'x', view: cut,
    summary: 'A seed packed for a sea voyage, with its own float, armour, food and water.',
    what: 'The fruit of the coconut palm. Botanically it is a drupe, not a nut.',
    parts: [
      p('Husk', 'leaf', 'A thick, fibrous wall. It softens the fall and helps the fruit to float.', () => lathe(hollow(1.3, 1.5, 0, 0.32), undefined, OPEN)),
      p('Shell', 'wood-dark', 'The hard layer around the seed, and what most people think of as the coconut.', () => shell(0.96, 0.86, undefined, 1.08)),
      p('Flesh', 'white', 'The white layer that is eaten. It feeds the young palm.', () => shell(0.85, 0.66, undefined, 1.08)),
      p('Water', 'water', 'A clear liquid in the hollow centre of a young fruit.', () => lathe([...drop(0.64, 0.69, 0).filter(([, y]) => y < 0.12), [0, 0.12]])),
    ],
  },
  {
    slug: 'watermelon', title: 'Watermelon', category, article: 'Watermelon', tint: 'mint', axis: 'x', view: cut,
    summary: 'A thick rind around sweet, watery flesh, with seeds scattered through it.',
    what: 'A flowering plant of the gourd family, grown for its large fruit: a berry with a hard rind and no internal divisions.',
    parts: [
      p('Rind', 'green', 'A firm wall that keeps the water in and holds the fruit in shape.', () => group(shell(1.3, 1.22, undefined, 0.94), ...Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * 0.5 + 0.14 + (i / 8) * (Math.PI * 1.5 - 0.28);
        return wire(Array.from({ length: 15 }, (_, k) => { const t = -1.45 + (k / 14) * 2.9; const r = 1.3 * Math.cos(t); const w = a + 0.06 * Math.sin(k * 2.2); return [r * Math.sin(w), 1.225 * Math.sin(t), r * Math.cos(w)]; }), 0.035, 'leaf');
      }))),
      p('White rind', 'cream', 'A pale, firm layer between the skin and the flesh. It can be eaten too.', () => shell(1.21, 1.1, undefined, 0.94)),
      p('Flesh', 'red', 'Sweet and full of water, usually deep red to pink.', () => shell(1.09, 0.02, undefined, 0.94)),
      p('Seeds', 'black', 'Spread through the flesh, so that they travel with whoever eats it.', () => many(22, (i) => {
        const a = i * 0.29 * 2; const r = 0.62 + 0.16 * chance(i);
        const y = r * Math.sin(a); const d = r * Math.cos(a);
        return i % 2 ? at(turn(ball(0.055, undefined, 0.6, 1.5, 0.9), 0, 0, a), Math.abs(d), y, 0.0) : at(turn(ball(0.055, undefined, 0.9, 1.5, 0.6), a, 0, 0), 0.0, y, Math.abs(d));
      })),
    ],
  },
  {
    slug: 'onion', title: 'Onion', category, article: 'Onion', tint: 'lilac', axis: 'x', view: cut,
    summary: 'A bud wrapped in thick leaves, each one storing food for next year.',
    what: 'The most widely grown vegetable of the genus Allium. The bulb is made of layers around a central bud.',
    parts: [
      p('Dry skin', 'orange', 'Papery outer layers that stop the bulb from drying out.', () => group(lathe(hollow(1.1, 1.0, 0, 0.04), undefined, OPEN), rod([0, 0.92, 0], [0, 1.45, 0], 0.16, undefined, 0.05), many(12, (i) => at(turn(rod([0, 0, 0], [0, -0.3, 0], 0.015), 0.5 * Math.cos(i), 0, 0.5 * Math.sin(i)), 0.1 * Math.sin(i), -0.96, 0.1 * Math.cos(i)), 'cream'))),
      p('Outer layers', 'cream', 'Swollen leaf bases, full of water and sugars.', () => shell(1.04, 0.84, undefined, 0.92)),
      p('Middle layers', 'white', 'More leaves, packed one inside another.', () => shell(0.82, 0.62, undefined, 0.94)),
      p('Inner layers', 'cream', 'The youngest leaves, still tender.', () => shell(0.6, 0.38, undefined, 0.98)),
      p('Bud', 'leaf', 'The growing point. In the next season it sends up the new shoot.', () => ball(0.34, undefined, 0.8, 1.4, 0.8)),
    ],
  },
  {
    slug: 'peach', title: 'Peach', category, article: 'Peach', tint: 'cream', axis: 'x', view: cut,
    summary: 'Soft skin and juicy flesh around a stone that is built not to be eaten.',
    what: 'A tree of the genus Prunus and its round, juicy fruit, whose single large seed sits inside a hard stone.',
    parts: [
      p('Skin', 'pink', 'Thin and velvety. Its blush tells animals that the fruit is ripe.', () => group(shell(1.2, 1.15, undefined, 0.95), rod([0, 1.08, 0], [0.06, 1.42, 0], 0.045, 'wood'), at(turn(board(petal(0.95, 0.26), -0.015, 0.015, 'leaf'), -0.4, 0, -1.1), 0.04, 1.3, 0))),
      p('Flesh', 'orange', 'Sweet and full of juice, to be worth picking.', () => shell(1.14, 0.52, undefined, 0.95)),
      p('Stone', 'wood-dark', 'A hard, wrinkled case that survives being chewed and swallowed.', () => shell(0.5, 0.4, undefined, 1.2)),
      p('Seed', 'cream', 'The part that can become a new tree.', () => ball(0.3, undefined, 0.8, 1.25, 0.6)),
    ],
  },
  {
    slug: 'earth', title: 'Earth', category: 'Science', article: 'Internal structure of Earth', tint: 'lilac', axis: 'x', view: cut,
    summary: 'A thin cool skin over hot rock, around a liquid metal ocean and a solid metal ball.',
    what: 'The planet is built in layers: a solid crust, a highly viscous mantle, a liquid outer core that makes the magnetic field, and a solid inner core.',
    parts: [
      p('Crust', 'blue', 'The solid outer shell that carries the oceans and the land. It is drawn far too thick here.', () => group(shell(1.4, 1.33), ...([[2.1, 0.5, 0.34], [2.6, -0.4, 0.4], [3.5, 0.4, 0.5], [4.4, -0.35, 0.4], [5.1, 0.45, 0.42], [5.75, -0.3, 0.3]] as const).map(([a, t, s], i) => {
        const o = ball(1.4 * s, 'green', 1, 0.75 + 0.3 * chance(i), 0.1);
        const h = 1.36; return at(turn(o, 0, a, 0).rotateX(-t), h * Math.cos(t) * Math.sin(a), h * Math.sin(t), h * Math.cos(t) * Math.cos(a));
      }))),
      p('Mantle', 'red', 'Hot rock that creeps very slowly and carries the plates above it.', () => shell(1.32, 0.78)),
      p('Outer core', 'orange', 'Liquid metal. Its flow generates the magnetic field.', () => shell(0.77, 0.42)),
      p('Inner core', 'yellow', 'Solid metal, held solid by the pressure around it.', () => ball(0.41)),
    ],
  },
  {
    slug: 'sun', title: 'Sun', category: 'Science', article: 'Sun', tint: 'cobalt', axis: 'x', view: cut,
    summary: 'A ball of hot plasma that makes its light deep inside and lets it out at the surface.',
    what: 'The star at the centre of the Solar System: a massive, nearly perfect sphere of hot plasma, heated by nuclear fusion in its core.',
    parts: [
      p('Photosphere', 'yellow', 'The visible surface, where light finally escapes into space.', () => group(shell(1.4, 1.34), ...[[4.2, 0.3], [4.35, 0.2], [5.6, -0.3], [7.2, 0.35]].map(([a, t]) => at(ball(0.08, 'wood', 1, 0.8, 1), 1.36 * Math.cos(t) * Math.sin(a), 1.36 * Math.sin(t), 1.36 * Math.cos(t) * Math.cos(a))))),
      p('Convective zone', 'orange', 'Hot plasma rises, cools and sinks again, like water in a pan.', () => shell(1.33, 0.95)),
      p('Radiative zone', 'lava', 'Energy moves outwards here as light, passed from particle to particle.', () => shell(0.94, 0.4)),
      p('Core', 'light', 'Hydrogen fuses into helium here, which powers everything else.', () => ball(0.39)),
    ],
  },
  {
    slug: 'saturn', title: 'Saturn', category: 'Science', article: 'Saturn', tint: 'cobalt', axis: 'y', view: [30, 20],
    summary: 'A gas giant that would be plain from a distance if it did not wear its rings.',
    what: 'The sixth planet from the Sun and the second largest in the Solar System. It is a gas giant, made mostly of hydrogen and helium.',
    parts: [
      p('Core', 'wood-dark', 'Thought to be rock and metal, at the centre.', () => ball(0.34)),
      p('Metallic hydrogen', 'steel', 'Hydrogen squeezed so hard that it conducts electricity like a metal.', () => shell(0.68, 0.35, undefined, 0.94)),
      p('Outer layers', 'sand', 'Hydrogen and helium, liquid below and gas above.', () => shell(1, 0.69, undefined, 0.92)),
      p('Inner ring', 'cream', 'Countless pieces of ice with a little rock, all in orbit.', () => lathe([[1.25, -0.012], [1.62, -0.012], [1.62, 0.012], [1.25, 0.012], [1.25, -0.012]])),
      p('Outer ring', 'bread', 'Set apart from the inner ring by a dark gap.', () => lathe([[1.7, -0.012], [2.05, -0.012], [2.05, 0.012], [1.7, 0.012], [1.7, -0.012]])),
    ],
  },
  {
    slug: 'volcano', title: 'Volcano', category: 'Science', article: 'Volcano', tint: 'sky', axis: 'y', view: [26, 14],
    summary: 'A mountain that builds itself, one eruption at a time.',
    what: 'A vent or fissure in the crust of a planet that lets hot lava, ash and gases escape from a magma chamber below.',
    parts: [
      p('Magma chamber', 'lava', 'A pool of melted rock under the ground. Pressure here starts an eruption.', () => at(ball(0.62, undefined, 1.5, 0.6, 1.1), 0, -0.6, 0)),
      p('Crust', 'stone', 'The rock that the melted rock must break through.', () => group(disc(1.95, -0.2, 0.05, undefined, 1.95, OPEN), disc(1.95, 0.05, 0.1, 'green', 1.95, OPEN))),
      p('Conduit', 'lava', 'The pipe that leads up to the vent.', () => group(rod([0, -0.2, 0], [0, 1.5, 0], 0.13), rod([0, 0.55, 0], [-0.75, 1.05, 0], 0.06))),
      p('Older layers', 'sand', 'Lava and ash from earlier eruptions, now hard.', () => lathe([[0.14, 0.1], [1.25, 0.1], [0.42, 1.2], [0.14, 1.25]], undefined, OPEN)),
      p('Cone', 'chocolate', 'The newest layers, which give the mountain its shape.', () => lathe([[1.27, 0.1], [1.75, 0.1], [0.95, 0.75], [0.42, 1.62], [0.3, 1.66], [0.16, 1.42], [0.16, 1.27], [0.44, 1.22]], undefined, OPEN)),
      p('Ash cloud', 'grey', 'Broken rock and gas, thrown high into the air.', () => group(...[[0, 1.85, 0.26], [-0.16, 2.15, 0.34], [0.22, 2.2, 0.3], [0.02, 2.5, 0.42], [-0.32, 2.58, 0.3], [0.38, 2.6, 0.3]].map(([x, y, r]) => at(ball(r), x, y, 0)))),
    ],
  },
  {
    slug: 'tooth', title: 'Tooth', category, article: 'Tooth', tint: 'mint', axis: 'x', view: [30, 12],
    summary: 'A hard tool with a living middle, set in the jaw on its own roots.',
    what: 'A hard, calcified structure in the jaws of many vertebrates, used to break down food. Teeth are not made of bone.',
    parts: (() => {
      const crown = (o: number): Point[] => soft([[0, 0.62 - o], [0.42 - o, 0.78 - o], [0.78 - o, 0.62 - o], [0.88 - o, 0.2], [0.7 - o, -0.32]]);
      const roots = (r: number, y: number, l: number) => [-1, 1].map((s) => rod([0.34 * s, y, 0], [0.5 * s, y - l, 0], r, undefined, r * 0.4));
      return [
        p('Enamel', 'white', 'The hardest layer. It takes the wear of chewing.', () => lathe([...crown(0), ...crown(0.14).reverse()], undefined, OPEN)),
        p('Dentine', 'cream', 'Forms most of the tooth, and cushions the brittle enamel.', () => group(lathe([...crown(0.15), ...crown(0.5).reverse()], undefined, OPEN), ...roots(0.3, -0.3, 1.35))),
        p('Pulp', 'red', 'Soft tissue with blood vessels and nerves. It keeps the tooth alive and feels pain.', () => group(at(ball(0.3, undefined, 1.1, 1, 1), 0, 0.05, 0), ...[-1, 1].map((s) => rod([0.12 * s, 0, 0], [0.34 * s, -1.2, 0], 0.09, undefined, 0.04)))),
        p('Gum', 'pink', 'Closes around the neck of the tooth and seals the root from the mouth.', () => lathe([[0.74, -0.7], [1.2, -0.7], [1.2, -0.42], [1.02, -0.22], [0.76, -0.2]], undefined, OPEN)),
      ];
    })(),
  },
  {
    slug: 'tree-trunk', title: 'Tree trunk', category, article: 'Trunk (botany)', tint: 'pink', axis: 'y', view: [28, 30],
    summary: 'A column that lifts leaves to the light, growing outwards one ring at a time.',
    what: 'The main woody axis of a tree. It holds up the crown and carries water, minerals and food between roots and leaves.',
    parts: [
      p('Heartwood', 'wood-dark', 'Old wood at the centre. It no longer carries water, but it stiffens the trunk.', () => group(disc(0.52, 0, 2), ...[0.15, 0.27, 0.39].map((r) => ring(r, 0.008, 2, 'chocolate')))),
      p('Sapwood', 'wood', 'Younger wood that carries water up from the roots.', () => group(lathe([[0.53, 0], [0.88, 0], [0.88, 1.72], [0.53, 1.72], [0.53, 0]]), ...[0.62, 0.71, 0.8].map((r) => ring(r, 0.008, 1.72, 'bread')))),
      p('Growing layer', 'leaf', 'The cambium. This thin layer makes new wood inside and new bark outside.', () => lathe([[0.89, 0], [0.94, 0], [0.94, 1.45], [0.89, 1.45], [0.89, 0]])),
      p('Inner bark', 'cream', 'Carries sugars from the leaves to the rest of the tree.', () => lathe([[0.95, 0], [1.05, 0], [1.05, 1.2], [0.95, 1.2], [0.95, 0]])),
      p('Outer bark', 'chocolate', 'Dead and tough. It keeps out weather, insects and fire.', () => group(lathe([[1.06, 0], [1.2, 0], [1.2, 0.95], [1.06, 0.95], [1.06, 0]]), around(22, (i) => at(block(0.1, 0.86 - 0.2 * chance(i), 0.16, 0.04), 1.2, 0.46, 0)))),
    ],
  },
  {
    slug: 'flower', title: 'Flower', category, article: 'Flower', tint: 'sun', axis: 'y', view: [24, 26],
    summary: 'A signal, a landing place and a nursery, arranged in rings around one stem.',
    what: 'The reproductive structure of a flowering plant, usually arranged in rings around the end of a stalk.',
    parts: [
      p('Stem', 'green', 'Lifts the flower to where wind or insects can reach it.', () => group(rod([0, -1.6, 0], [0, 0, 0], 0.055), at(turn(board(petal(0.9, 0.24), -0.012, 0.012), -0.3, 0, -0.9), 0, -1.1, 0), at(turn(board(petal(0.8, 0.22), -0.012, 0.012), -0.3, 0, 0.9), 0, -0.85, 0))),
      p('Sepals', 'leaf', 'Wrap the bud and protect it before it opens.', () => around(5, () => turn(board(petal(0.55, 0.14), -0.015, 0.015), 0, Math.PI / 2, -1.45)), { count: 5 }),
      p('Petals', 'pink', 'Their colour and shape call to insects and birds.', () => around(8, () => at(turn(board(petal(1.15, 0.36), -0.015, 0.015), 0, Math.PI / 2, -1.15), 0.08, 0.06, 0)), { count: 8 }),
      p('Stamens', 'yellow', 'Make pollen, and hold it where a visitor will brush against it.', () => group(around(9, () => rod([0.08, 0.08, 0], [0.3, 0.6, 0], 0.014), 'cream'), around(9, () => at(ball(0.06, undefined, 1, 1.5, 1), 0.3, 0.62, 0))), { count: 9 }),
      p('Pistil', 'green', 'Catches pollen at its tip. Seeds form in its base.', () => lathe(soft([[0, 0.05], [0.13, 0.12], [0.15, 0.3], [0.05, 0.45], [0.04, 0.78], [0.11, 0.84], [0, 0.9]]))),
    ],
  },
  {
    slug: 'cell', title: 'Animal cell', category, article: 'Cell (biology)', tint: 'sun', axis: 'x', view: cut,
    summary: 'The smallest living unit: a bag of fluid with its own power supply and library.',
    what: 'The basic unit of all forms of life. Every cell has a jelly-like cytoplasm inside a membrane.',
    parts: [
      p('Membrane', 'sky', 'The outer skin. It decides what gets in and what gets out.', () => shell(1.4, 1.33, undefined, 0.86)),
      p('Cytoplasm', 'pink', 'The jelly that fills the cell and holds everything else in place.', () => shell(1.32, 0.62, undefined, 0.86)),
      p('Mitochondria', 'orange', 'Turn food into a form of energy that the cell can use.', () => group(...[[0.0, 0.62, 0.86], [0.05, -0.6, 0.72], [0.95, 0.42, 0.02], [0.8, -0.55, 0.05], [0.02, 0.05, 1.02]].map(([x, y, z], i) => at(turn(ball(0.19, undefined, 1.7, 0.75, 0.75), 0, i % 2 ? 0 : Math.PI / 2, i * 0.9), x, y, z))), { count: 5 }),
      p('Nucleus', 'blue', 'Holds the DNA, which carries the instructions for the whole cell.', () => shell(0.58, 0.3)),
      p('Nucleolus', 'red', 'A dense spot in the nucleus where ribosomes are put together.', () => ball(0.27)),
    ],
  },
  {
    slug: 'soil', title: 'Soil', category: 'Science', article: 'Soil horizon', tint: 'orange', axis: 'y', view: [32, 20],
    summary: 'Rock at the bottom, life at the top, and a slow exchange between the two.',
    what: 'Soil forms in layers called horizons, which lie parallel to the surface and differ from the layers above and below.',
    parts: (() => {
      const slab = (y: number, h: number, f?: 'stone') => at(block(2, h, 2, 0.04, f), 0, y + h / 2, 0);
      return [
        p('Bedrock', 'stone', 'Solid rock. As it weathers, it becomes the raw material for soil.', () => slab(0, 0.5)),
        p('Broken rock', 'sand', 'Weathered pieces of the rock below, hardly touched by living things.', () => group(slab(0.5, 0.45), many(16, (i) => at(turn(block(0.26, 0.2, 0.24, 0.07), i, i * 2, 0), -0.8 + 1.6 * chance(i), 0.7 + 0.1 * chance(i + 5), i % 2 ? 0.94 : -0.8 + 1.6 * chance(i + 9)), 'stone'), many(8, (i) => at(turn(block(0.24, 0.2, 0.26, 0.07), i, i, 0), 0.94, 0.7, -0.8 + i * 0.22), 'stone'))),
        p('Subsoil', 'bread', 'Collects the minerals and clay that water washes down.', () => slab(0.95, 0.5)),
        p('Topsoil', 'chocolate', 'Dark with rotted plants. Most roots and most soil life are here.', () => group(slab(1.45, 0.4), wire([[-0.7, 1.7, 1], [-0.45, 1.62, 1.03], [-0.3, 1.74, 1.03], [-0.05, 1.66, 1.0]], 0.045, 'pink'))),
        p('Plants', 'green', 'Hold the surface together, and feed the layer below when they die.', () => group(slab(1.85, 0.12), many(70, (i) => at(turn(rod([0, 0, 0], [0, 0.22 + 0.16 * chance(i), 0], 0.022, undefined, 0.004), 0.3 * (chance(i + 1) - 0.5), 0, 0.5 * (chance(i + 2) - 0.5)), -0.92 + 1.84 * chance(i + 3), 1.95, -0.92 + 1.84 * chance(i + 8))))),
      ];
    })(),
  },
] satisfies Thing[];
