import {
  around,
  at,
  ball,
  block,
  board,
  chance,
  disc,
  group,
  holed,
  lathe,
  many,
  OPEN,
  part as p,
  panel,
  pipe,
  plate,
  poly,
  ring,
  rod,
  soft,
  type Thing,
  turn,
  wire,
} from './kit';

const category = 'Everyday Objects';
const wavy = (r: number, waves: number, depth: number) =>
  poly(
    Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2;
      const d = r + depth * Math.sin(a * waves);
      return [d * Math.cos(a), d * Math.sin(a)];
    }),
  );

export default [
  {
    slug: 'hamburger',
    title: 'Hamburger',
    category,
    article: 'Hamburger',
    tint: 'sun',
    summary: 'A hot patty and cool fillings, stacked between two halves of a bun.',
    what: 'A patty, usually of ground beef, served inside a sliced bun with fillings such as lettuce, tomato, onion and pickles.',
    parts: [
      p(
        'Bottom bun',
        'bread',
        'The flat half that carries everything above it and takes up the juices.',
        () =>
          lathe([[0, 0], [1.1, 0], [1.24, 0.12], [1.22, 0.3], [0, 0.3]]),
      ),
      p('Lettuce', 'leaf', 'A crisp, wavy leaf that adds crunch and keeps wet fillings off the bread.', () =>
        plate(wavy(1.27, 11, 0.09), 0.3, 0.37),
      ),
      p('Patty', 'meat', 'The ground meat that gives the burger its name, browned on both faces.', () =>
        lathe([[0, 0.37], [1.12, 0.37], [1.2, 0.46], [1.2, 0.56], [1.12, 0.66], [0, 0.66]]),
      ),
      p(
        'Cheese',
        'yellow',
        'A thin slice laid on while the patty is hot, so that it softens and grips.',
        () => turn(plate(panel(1.95, 1.95, 0.06), 0.66, 0.71), 0, 0.5),
      ),
      p(
        'Tomato',
        'red',
        'Slices that bring moisture and a little sharpness.',
        () =>
          group(
            ...[0, 1, 2].map((i) =>
              at(disc(0.52, 0.71, 0.8), 0.56 * Math.cos(i * 2.1), 0, 0.56 * Math.sin(i * 2.1)),
            ),
          ),
        { count: 3 },
      ),
      p('Top bun', 'bread', 'The domed half. It gives the hands something soft and dry to hold.', () =>
        group(
          lathe([[0, 0.8], [1.2, 0.8], [1.26, 0.92], [1.18, 1.14], [0.95, 1.35], [0.6, 1.49], [0.3, 1.54], [0, 1.55]]),
          many(
            26,
            (i) => {
              const r = 0.12 + 0.72 * Math.sqrt(chance(i));
              const a = i * 2.4;
              return at(
                ball(0.05, 'cream', 1, 0.5, 0.7),
                r * Math.cos(a),
                1.555 - 0.27 * r * r,
                r * Math.sin(a),
              );
            },
            'cream',
          ),
        ),
      ),
    ],
  },
  {
    slug: 'ice-cream-cone',
    title: 'Ice cream cone',
    category,
    article: 'Ice cream cone',
    tint: 'pink',
    summary: 'An edible handle: a crisp wafer that lets you walk away with something melting.',
    what: 'A brittle, cone-shaped pastry, usually a wafer, made so that ice cream can be eaten without a bowl or spoon.',
    parts: [
      p('Cone', 'bread', 'The wafer. Its ridges stiffen it, and its shape fits the hand.', () =>
        group(
          lathe([[0, -1.6], [0.08, -1.6], [0.62, 0], [0.55, 0], [0, -1.45]]),
          ...[-1.2, -0.8, -0.4, -0.04].map((y) => ring(0.62 + y * 0.335, 0.025, y)),
        ),
      ),
      p('Bottom scoop', 'pink', 'Pressed into the mouth of the cone, so that it cannot roll off.', () =>
        group(ball(0.68).translateY(0.28), ring(0.6, 0.12, 0.05)),
      ),
      p('Top scoop', 'cream', 'Rests in the dent between the scoop below and its own soft edge.', () =>
        group(ball(0.58).translateY(1.0), ring(0.5, 0.11, 0.8)),
      ),
      p('Sauce', 'chocolate', 'Poured on cold ice cream, it thickens as it runs.', () =>
        lathe([[0, 1.64], [0.3, 1.56], [0.52, 1.36], [0.6, 1.2], [0.64, 1.18], [0.56, 1.42], [0.32, 1.63], [0, 1.7]]),
      ),
      p('Cherry', 'red', 'A sweet finish, and a marker for the top.', () =>
        group(
          ball(0.16).translateY(1.83),
          wire(
            [[0, 1.97, 0], [0.04, 2.15, 0], [0.16, 2.32, 0]],
            0.015,
            'leaf',
          ),
        ),
      ),
    ],
  },
  {
    slug: 'pizza',
    title: 'Pizza',
    category,
    article: 'Pizza',
    tint: 'tomato',
    summary: 'A flat round of dough that is plate, base and crust at once.',
    what: 'An Italian dish: a flat base of leavened wheat dough topped with tomato, cheese and other ingredients, and baked very hot.',
    view: [20, 38],
    parts: [
      p(
        'Dough base',
        'bread',
        'Stretched thin in the middle and left thick at the rim, which puffs up in the oven.',
        () => group(disc(1.7, 0, 0.09), ring(1.62, 0.15, 0.12)),
      ),
      p('Tomato sauce', 'red', 'Spread short of the rim. It keeps the middle of the dough moist.', () =>
        disc(1.47, 0.09, 0.14),
      ),
      p('Cheese', 'cream', 'Melts into a sheet that holds the toppings in place.', () =>
        plate(wavy(1.38, 9, 0.05), 0.14, 0.2),
      ),
      p(
        'Sausage',
        'red',
        'Thin slices that crisp at the edges.',
        () =>
          many(9, (i) => {
            const r = i < 2 ? 0.35 : 1.0;
            const a = i < 2 ? i * Math.PI : i * 0.9;
            return at(disc(0.21, 0.2, 0.26), r * Math.cos(a), 0, r * Math.sin(a));
          }),
        { count: 9 },
      ),
      p(
        'Basil',
        'green',
        'Fresh leaves for scent and colour.',
        () =>
          many(6, (i) =>
            at(
              turn(ball(0.17, undefined, 1, 0.16, 0.55), 0, i * 1.3),
              0.68 * Math.cos(i + 0.4),
              0.29,
              0.68 * Math.sin(i + 0.4),
            ),
          ),
        { count: 6 },
      ),
    ],
  },
  {
    slug: 'taco',
    title: 'Taco',
    category,
    article: 'Taco',
    tint: 'orange',
    summary: 'A small tortilla folded round its filling, so the plate is part of the meal.',
    what: 'A traditional Mexican dish of a small corn or wheat tortilla folded around a filling and eaten by hand.',
    view: [28, 18],
    parts: [
      p(
        'Tortilla',
        'yellow',
        'The folded corn or wheat round. The fold makes a trough that holds the filling.',
        () => {
        const arc = (r: number, back = false): [number, number][] =>
          Array.from({ length: 13 }, (_, i) => {
            const a = Math.PI + ((back ? 12 - i : i) / 12) * Math.PI;
            return [r * Math.cos(a), r * Math.sin(a)];
          });
        const half = poly(
          Array.from({ length: 25 }, (_, i) => [1.35 * Math.cos((i / 24) * Math.PI), 1.25 * Math.sin((i / 24) * Math.PI)]),
        );
        const side = (k: number) => at(turn(board(half, -0.035, 0.035), 0.2 * k), 0, -0.2, 0.27 * k);
        const fold = turn(board(poly([...arc(0.305), ...arc(0.235, true)]), -1.35, 1.35), 0, Math.PI / 2);
        return group(side(1), side(-1), fold.translateY(-0.18));
      }),
      p('Meat', 'meat', 'The main filling, in the bottom of the fold where it is held most firmly.', () =>
        many(16, (i) => at(ball(0.2), -1.05 + (i % 8) * 0.3, -0.05 + 0.12 * chance(i), i < 8 ? -0.12 : 0.12)),
      ),
      p('Lettuce', 'leaf', 'Shredded, so that it packs into the gaps.', () =>
        many(26, (i) =>
          at(
            turn(block(0.5, 0.05, 0.09, 0.02), chance(i) * 2, chance(i + 40) * 3, chance(i + 80)),
            -1 + 2 * chance(i + 9),
            0.42 + 0.2 * chance(i + 3),
            -0.16 + 0.32 * chance(i + 7),
          ),
        ),
      ),
      p('Tomato', 'red', 'Diced, for moisture between bites.', () =>
        many(12, (i) =>
          at(
            turn(block(0.17, 0.17, 0.17), i, i),
            -1 + (i * 2) / 11,
            0.76 + 0.08 * chance(i),
            -0.18 + 0.36 * chance(i + 5),
          ),
        ),
      ),
      p('Cheese', 'cream', 'Grated over the top, where it catches in everything below.', () =>
        many(26, (i) =>
          at(
            turn(block(0.32, 0.035, 0.035, 0.01), 0, chance(i) * 3, chance(i + 4) - 0.5),
            -1 + 2 * chance(i + 2),
            0.96 + 0.07 * chance(i),
            -0.2 + 0.4 * chance(i + 6),
          ),
        ),
      ),
    ],
  },
  {
    slug: 'layer-cake',
    title: 'Layer cake',
    category,
    article: 'Layer cake',
    tint: 'lilac',
    summary: 'Thin cakes stacked with something soft between them, then dressed as one.',
    what: 'A cake made of several stacked sheets of cake held together by a filling such as frosting or jam, and often covered with icing.',
    parts: [
      p('Plate', 'white', 'Carries the cake, and gives its base a clean edge.', () =>
        lathe([[0, -0.12], [0.9, -0.12], [1.6, 0], [1.6, 0.05], [0.9, 0], [0, 0]]),
      ),
      p('Bottom sponge', 'chocolate', 'The layer that bears the weight, so it must be the firmest.', () =>
        disc(1.2, 0.05, 0.42, undefined, 1.2, OPEN),
      ),
      p('Jam', 'red', 'A sticky filling that glues one layer to the next.', () =>
        disc(1.19, 0.42, 0.5, undefined, 1.19, OPEN),
      ),
      p('Middle sponge', 'chocolate', 'Trimmed flat, so the stack stays level.', () =>
        disc(1.2, 0.5, 0.86, undefined, 1.2, OPEN),
      ),
      p('Cream', 'cream', 'A second filling. It keeps the crumb from drying out.', () =>
        disc(1.19, 0.86, 0.96, undefined, 1.19, OPEN),
      ),
      p(
        'Icing',
        'pink',
        'Covers the top and runs down the side, hiding the joints and sealing in moisture.',
        () =>
          group(
            lathe(
              [[0, 1.0], [1.22, 1.0], [1.22, 0.62], [1.3, 0.62], [1.31, 1.06], [1.22, 1.14], [0, 1.14]],
              undefined,
              OPEN,
            ),
            around(9, (i) => at(ball(0.15, undefined, 1, 0.8, 1), 1.08, 1.2, 0.02 * i)),
          ),
      ),
      p(
        'Candles',
        'blue',
        'One flame for each thing worth counting.',
        () =>
          group(
            around(5, () => at(disc(0.045, 1.12, 1.6), 0.6, 0, 0)),
            around(5, () => at(ball(0.055, 'light', 1, 1.7, 1), 0.6, 1.72, 0), 'light'),
          ),
        { count: 5 },
      ),
    ],
  },
  {
    slug: 'doughnut',
    title: 'Doughnut',
    category,
    article: 'Doughnut',
    tint: 'sky',
    summary: 'A ring of fried dough whose hole lets the middle cook as fast as the edge.',
    what: 'A sweet snack of leavened dough or batter that is usually deep fried, and sometimes baked.',
    view: [24, 34],
    parts: [
      p('Dough ring', 'bread', 'Leavened dough, fried until it is brown outside and light inside.', () =>
        ring(1, 0.5, 0, undefined, 0.8),
      ),
      p('Glaze', 'pink', 'Poured on while the ring is warm. It sets into a thin shell.', () =>
        lathe([
          ...Array.from({ length: 15 }, (_, i): [number, number] => {
            const a = -0.12 + (i / 14) * (Math.PI + 0.24);
            return [1 + 0.55 * Math.cos(a), 0.44 * Math.sin(a)];
          }),
          ...Array.from({ length: 15 }, (_, i): [number, number] => {
            const a = Math.PI + 0.12 - (i / 14) * (Math.PI + 0.24);
            return [1 + 0.505 * Math.cos(a), 0.405 * Math.sin(a)];
          }),
        ]),
      ),
      p('Sprinkles', 'yellow', 'Hard sugar strands pressed in before the glaze sets.', () =>
        group(
          ...(['yellow', 'blue', 'white', 'green'] as const).map((f, k) =>
            many(
              16,
              (i) => {
                const a = (i + k / 4) * 0.393;
                const t = Math.PI * (0.22 + 0.56 * chance(i * 4 + k));
                const r = 1 + 0.57 * Math.cos(t);
                return at(
                  turn(block(0.19, 0.055, 0.055, 0.027), 0, chance(i + k * 20) * 3, 0),
                  r * Math.cos(a),
                  0.46 * Math.sin(t),
                  r * Math.sin(a),
                );
              },
              f,
            ),
          ),
        ),
      ),
    ],
  },
  {
    slug: 'sushi',
    title: 'Sushi',
    category,
    article: 'Sushi',
    tint: 'cobalt',
    summary: 'A slice of fish on a hand-pressed block of seasoned rice.',
    what: 'A Japanese dish defined by its vinegared rice, combined with ingredients such as seafood, vegetables or meat.',
    view: [30, 24],
    parts: [
      p('Board', 'wood-dark', 'A plain wooden stand that keeps the piece off the table.', () =>
        group(
          block(3, 0.12, 1.7, 0.04).translateY(-0.06),
          many(2, (i) => at(block(0.14, 0.22, 1.5, 0.03), i ? 1 : -1, -0.22, 0)),
        ),
      ),
      p('Rice', 'white', 'Rice seasoned with vinegar, pressed just hard enough to hold together.', () =>
        group(
          block(1.8, 0.56, 0.84, 0.27).translateY(0.29),
          many(60, (i) => {
            const a = i * 2.4;
            return at(
              turn(ball(0.075, undefined, 1.6, 0.8, 0.8), 0, a, 0),
              0.82 * Math.cos(a),
              0.12 + 0.34 * chance(i),
              0.4 * Math.sin(a),
            );
          }),
        ),
      ),
      p('Wasabi', 'leaf', 'A hot green paste that also sticks the fish to the rice.', () =>
        at(ball(0.2, undefined, 1.6, 0.25, 1), 0, 0.6, 0),
      ),
      p('Fish', 'orange', 'Usually raw. It is sliced across the grain so that it bites cleanly.', () =>
        group(
          ...[0].map(() => at(turn(block(2.15, 0.2, 0.96, 0.1), 0, 0, 0), 0, 0.72, 0)),
          many(
            6,
            (i) => at(turn(block(0.05, 0.03, 0.96, 0.01), 0, 0.5, 0), -0.8 + i * 0.32, 0.825, 0),
            'cream',
          ),
        ),
      ),
      p('Seaweed band', 'black', 'A strip of dried seaweed that ties a loose topping down.', () =>
        turn(
          board(holed(panel(1.06, 0.94, 0.12), panel(1.0, 0.88, 0.1)), -0.17, 0.17),
          0,
          Math.PI / 2,
        ).translateY(0.43),
      ),
    ],
  },
  {
    slug: 'hot-dog',
    title: 'Hot dog',
    category,
    article: 'Hot dog',
    tint: 'tomato',
    summary: 'A sausage in a split bun, which serves as plate, napkin and handle.',
    what: 'A grilled, steamed or boiled sausage, served in the slit of a partly sliced bun.',
    view: [32, 28],
    parts: [
      p('Bun', 'bread', 'Cut most of the way through. The uncut side works as a hinge.', () =>
        group(
          at(block(3, 0.34, 1.05, 0.17), 0, -0.2, 0),
          at(turn(block(3, 0.72, 0.42, 0.2), 0.22, 0, 0), 0, 0.12, -0.42),
          at(turn(block(3, 0.72, 0.42, 0.2), -0.22, 0, 0), 0, 0.12, 0.42),
        ),
      ),
      p('Sausage', 'red', 'A frankfurter or wiener. The dish takes its name from it.', () =>
        turn(
          lathe([[0, -1.7], [0.16, -1.66], [0.26, -1.5], [0.28, -1.2], [0.28, 1.2], [0.26, 1.5], [0.16, 1.66], [0, 1.7]]),
          0,
          0,
          Math.PI / 2,
        ).translateX(0.26),
      ),
      p('Mustard', 'yellow', 'Piped in a wave, so that every bite gets some.', () =>
        wire(
          Array.from({ length: 25 }, (_, i) => [-1.4 + i * 0.1167, 0.56, 0.12 * Math.sin(i * 1.3)]),
          0.055,
        ),
      ),
    ],
  },
  {
    slug: 'bento',
    title: 'Bento',
    category,
    article: 'Bento',
    tint: 'leaf',
    summary: 'A whole meal packed in one box, with every food given its own place.',
    what: 'A single-portion meal of Japanese origin, typically rice with fish or meat and vegetables, packed in a lidded box.',
    view: [24, 40],
    parts: [
      p('Box', 'red', 'Shallow and rigid. It is carried, opened and eaten from.', () =>
        group(
          plate(panel(3, 2.1, 0.25), 0, 0.08),
          plate(holed(panel(3, 2.1, 0.25), panel(2.84, 1.94, 0.19)), 0.08, 0.72),
        ),
      ),
      p('Divider', 'black', 'Keeps flavours and juices from mixing on the way.', () =>
        group(
          at(block(0.06, 0.5, 1.92, 0.02), 0.15, 0.34, 0),
          at(block(1.26, 0.5, 0.06, 0.02), 0.8, 0.34, 0),
        ),
      ),
      p('Rice', 'white', 'The largest share of the box, with a pickled plum in the middle.', () =>
        group(at(block(1.46, 0.42, 1.84, 0.14), -0.64, 0.3, 0), at(ball(0.17, 'red'), -0.64, 0.56, 0)),
      ),
      p(
        'Fish',
        'orange',
        'The main dish, cut to fit its corner.',
        () => many(3, (i) => at(turn(block(0.36, 0.3, 0.76, 0.1), 0.15, 0, 0), 0.42 + i * 0.4, 0.34, -0.48)),
        { count: 3 },
      ),
      p('Vegetables', 'green', 'Cooked or pickled, for colour as much as for taste.', () =>
        group(
          many(7, (i) => at(ball(0.17), 0.4 + (i % 4) * 0.27, 0.32 + 0.06 * chance(i), i < 4 ? 0.3 : 0.62)),
          many(3, (i) => at(turn(disc(0.17, 0, 0.08), 0.5, 0, 0), 0.55 + i * 0.32, 0.46, 0.48), 'orange'),
        ),
      ),
      p('Lid', 'red', 'Closes the box for the journey and keeps the food from drying.', () =>
        plate(panel(3.08, 2.18, 0.29), 0.74, 0.88, undefined, 0.04),
      ),
    ],
  },
  {
    slug: 'moka-pot',
    title: 'Moka pot',
    category,
    article: 'Moka pot',
    tint: 'orange',
    summary: 'A stove-top pot that uses the pressure of heated water to push it up through coffee.',
    what: 'A coffee maker that drives hot water through ground coffee with vapour pressure and expanding gas. Alfonso Bialetti and his son Renato popularised it.',
    parts: [
      p(
        'Boiler',
        'aluminium',
        'Holds the water. As it heats, pressure builds above the water and pushes it out through the funnel.',
        () =>
          group(
            lathe(
              [[0, 0], [0.78, 0], [0.66, 0.95], [0.6, 0.95], [0.7, 0.06], [0, 0.06]],
              undefined,
              undefined,
              8,
            ),
            at(turn(disc(0.07, 0, 0.14, 'golden'), 0, 0, -Math.PI / 2), 0.68, 0.62, 0),
          ),
      ),
      p(
        'Funnel',
        'steel',
        'Its stem reaches down near the bottom of the boiler, so only water rises, not steam.',
        () =>
          lathe([[0.07, 0.16], [0.1, 0.16], [0.1, 0.62], [0.54, 0.7], [0.54, 1.0], [0.5, 1.0], [0.5, 0.74], [0.07, 0.66]]),
      ),
      p('Ground coffee', 'chocolate', 'Sits in the basket, where the water must pass through it.', () =>
        disc(0.49, 0.75, 1.0),
      ),
      p(
        'Filter and gasket',
        'rubber',
        'The mesh keeps grounds back. The ring around it seals the joint so that pressure cannot escape.',
        () => group(pipe(0.6, 0.46, 1.0, 1.07), disc(0.46, 1.01, 1.04, 'steel')),
      ),
      p(
        'Top chamber',
        'aluminium',
        'Collects the finished coffee, which wells up through the post in the middle.',
        () =>
          group(
            lathe(
              [[0.1, 1.08], [0.62, 1.08], [0.82, 2.1], [0.77, 2.1], [0.57, 1.14], [0.1, 1.14]],
              undefined,
              undefined,
              8,
            ),
            pipe(0.13, 0.08, 1.08, 1.8),
            at(turn(block(0.3, 0.3, 0.3, 0.05), 0, 0.78, 0), -0.78, 1.96, 0),
          ),
      ),
      p(
        'Handle',
        'black',
        'Plastic, and set well out from the metal, so that it stays cool.',
        () =>
          board(
            poly([[0.76, 1.98], [1.35, 2.02], [1.42, 1.9], [1.16, 1.0], [1.02, 1.0], [1.2, 1.82], [0.74, 1.8]]),
            -0.09,
            0.09,
            undefined,
            0.03,
          ),
        { to: [1.1, 1.0, 0] },
      ),
      p(
        'Lid',
        'aluminium',
        'Hinged above the handle. It stops the last of the coffee from spitting out.',
        () =>
          group(
            lathe(
              [[0, 2.12], [0.84, 2.12], [0.84, 2.17], [0.12, 2.36], [0, 2.36]],
              undefined,
              undefined,
              8,
            ),
            at(ball(0.11, 'black'), 0, 2.45, 0),
          ),
      ),
    ],
  },
  {
    slug: 'french-press',
    title: 'French press',
    category,
    article: 'French press',
    tint: 'mint',
    summary: 'A jug and a plunger: coffee steeps in the water, then a mesh pushes the grounds down.',
    what: 'A simple coffee brewer that works by steeping grounds in hot water for a few minutes before pressing them to the bottom.',
    parts: [
      p('Frame', 'steel', 'Holds the glass off the table and carries the handle.', () =>
        group(
          ring(0.8, 0.045, 0.1),
          ring(0.8, 0.045, 1.8),
          around(4, () => at(block(0.05, 1.78, 0.1, 0.02), 0.8, 0.94, 0)),
          at(turn(block(0.18, 1.5, 0.2, 0.08, 'black'), 0, 0, 0), 1.24, 1.0, 0),
          at(block(0.5, 0.08, 0.1, 0.03), 1.02, 1.66, 0),
          at(block(0.5, 0.08, 0.1, 0.03), 1.02, 0.34, 0),
        ),
      ),
      p('Glass jug', 'glass', 'Heat-resistant, and clear so that you can see the brew.', () =>
        lathe([[0, 0.12], [0.74, 0.12], [0.76, 2.05], [0.7, 2.05], [0.68, 0.18], [0, 0.18]]),
      ),
      p(
        'Coffee',
        'chocolate',
        'Grounds and water sit together here until the flavour has moved across.',
        () => disc(0.66, 0.2, 1.25),
      ),
      p(
        'Mesh filter',
        'steel',
        'A fine mesh between two plates. Its springy edge wipes the glass, so grounds cannot slip past.',
        () => group(disc(0.67, 1.3, 1.34), ring(0.65, 0.035, 1.38), disc(0.5, 1.4, 1.44, 'aluminium')),
      ),
      p(
        'Lid and plunger',
        'black',
        'The rod slides through the lid, which keeps it straight as you press.',
        () =>
          group(
            lathe([[0, 2.07], [0.8, 2.07], [0.8, 2.16], [0.4, 2.32], [0, 2.34]]),
            rod([0, 1.44, 0], [0, 2.9, 0], 0.035, 'steel'),
            at(ball(0.14), 0, 2.95, 0),
          ),
      ),
    ],
  },
  {
    slug: 'teapot',
    title: 'Teapot',
    category,
    article: 'Teapot',
    tint: 'sky',
    summary: 'A round-bellied pot that holds leaves back while it lets the tea go.',
    what: 'A vessel for steeping tea leaves or herbs in near-boiling water and serving the result, with a lid, a handle and a spout.',
    parts: [
      p('Body', 'blue', 'A round shape holds the most water for the least surface, so it cools slowly.', () =>
        group(
          lathe([
            [0, 0],
            ...soft([[0.55, 0], [0.92, 0.3], [1.06, 0.8], [0.94, 1.2], [0.6, 1.5]]),
            ...soft([[0.52, 1.5], [0.86, 1.16], [0.97, 0.8], [0.8, 0.34], [0.5, 0.12]]),
            [0, 0.12],
          ]),
          rod([0.85, 0.55, 0], [1.72, 1.42, 0], 0.24, undefined, 0.11),
          wire(
            [[-0.9, 1.25, 0], [-1.5, 1.42, 0], [-1.72, 0.95, 0], [-1.42, 0.48, 0], [-0.95, 0.42, 0]],
            0.1,
          ),
        ),
      ),
      p('Tea', 'lava', 'Colour and flavour leave the leaves for the water, faster when it is hotter.', () =>
        lathe([[0, 0.14], [0.55, 0.16], [0.88, 0.5], [0.95, 0.8], [0.88, 1.08], [0, 1.08]]),
      ),
      p('Strainer', 'steel', 'Holds the leaves, so they can be lifted out before the tea turns bitter.', () =>
        group(pipe(0.44, 0.41, 0.6, 1.5), disc(0.44, 0.58, 0.62), ring(0.48, 0.04, 1.52)),
      ),
      p('Tea leaves', 'green', 'Dried leaves that open out as they take up water.', () =>
        many(26, (i) =>
          at(
            turn(ball(0.09, undefined, 1.6, 0.4, 0.8), i, i * 2, 0),
            0.26 * Math.cos(i * 2.4),
            0.72 + 0.4 * chance(i),
            0.26 * Math.sin(i * 2.4),
          ),
        ),
      ),
      p('Lid', 'blue', 'Keeps heat in. The small hole lets air enter as tea pours out.', () =>
        group(
          lathe([[0, 1.56], [0.58, 1.56], [0.52, 1.68], [0.2, 1.82], [0, 1.84]]),
          at(ball(0.13), 0, 1.93, 0),
        ),
      ),
    ],
  },
  {
    slug: 'vacuum-flask',
    title: 'Vacuum flask',
    category,
    article: 'Vacuum flask',
    tint: 'leaf',
    summary: 'Two bottles, one inside the other, with almost nothing in between.',
    what: 'An insulating vessel of two flasks joined at the neck with a partly evacuated gap between them. James Dewar invented it.',
    parts: [
      p('Outer body', 'green', 'Protects the flask inside, and stays at room temperature in the hand.', () =>
        lathe(
          [[0, 0], [0.72, 0], [0.76, 0.05], [0.76, 2.1], [0.5, 2.4], [0.46, 2.4], [0.7, 2.06], [0.7, 0.08], [0, 0.08]],
          undefined,
          OPEN,
        ),
      ),
      p(
        'Inner flask',
        'aluminium',
        'Joined to the outer wall only at the neck. Heat has almost no path across the empty gap.',
        () =>
          lathe(
            [[0, 0.2], [0.56, 0.2], [0.6, 0.28], [0.6, 2.0], [0.42, 2.3], [0.42, 2.5], [0.38, 2.5], [0.38, 2.28], [0.55, 1.98], [0.55, 0.26], [0, 0.26]],
            undefined,
            OPEN,
          ),
      ),
      p('Drink', 'chocolate', 'Hot or cold, it drifts towards room temperature only slowly.', () =>
        lathe([[0, 0.28], [0.53, 0.28], [0.53, 1.9], [0, 1.9]]),
      ),
      p('Stopper', 'black', 'Closes the neck, which is where most of the remaining heat escapes.', () =>
        group(disc(0.36, 2.3, 2.55), disc(0.44, 2.55, 2.7), ring(0.37, 0.03, 2.42, 'rubber')),
      ),
      p('Cup', 'green', 'Screws over the stopper, and turns over to drink from.', () =>
        lathe([[0.5, 2.44], [0.58, 2.44], [0.5, 3.1], [0, 3.1], [0, 3.03], [0.44, 3.03]]),
      ),
    ],
  },
  {
    slug: 'pepper-mill',
    title: 'Pepper mill',
    category,
    article: 'Burr mill',
    tint: 'cream',
    summary: 'Turn the top, and two toothed rings crack peppercorns between them.',
    what: 'A burr mill: it grinds small, hard food between two abrasive surfaces. The gap between them sets how fine the result is.',
    parts: [
      p('Fixed ring', 'steel', 'The outer burr. It is fastened to the body and its teeth face inwards.', () =>
        group(
          pipe(0.42, 0.28, 0, 0.16),
          around(16, () => at(turn(block(0.06, 0.16, 0.05, 0.01), 0, 0, 0.2), 0.27, 0.08, 0)),
        ),
      ),
      p(
        'Turning burr',
        'black',
        'Driven by the rod. Coarse teeth above crack the corn and fine teeth below grind it.',
        () =>
          group(
            disc(0.24, 0.04, 0.34, undefined, 0.1),
            around(8, () => at(turn(block(0.05, 0.28, 0.06, 0.01), 0, 0.5, 0.45), 0.16, 0.2, 0)),
          ),
      ),
      p('Body', 'wood-dark', 'Holds the peppercorns and feeds them down by their own weight.', () =>
        lathe(
          [[0.44, 0.02], [0.62, 0.02], [0.62, 0.3], [0.44, 0.75], [0.4, 1.1], [0.52, 1.5], [0.5, 1.62], [0.36, 1.62], [0.32, 1.1], [0.34, 0.8], [0.44, 0.4]],
          undefined,
          OPEN,
        ),
      ),
      p('Peppercorns', 'chocolate', 'Dried berries, which keep their scent until they are broken.', () =>
        many(44, (i) => {
          const r = 0.24 * Math.sqrt(chance(i));
          return at(ball(0.07), r * Math.cos(i * 2.4), 0.5 + 0.85 * chance(i + 50), r * Math.sin(i * 2.4));
        }),
      ),
      p('Drive rod', 'steel', 'A square rod that carries the twist from the head to the burr.', () =>
        at(block(0.07, 1.9, 0.07, 0.01), 0, 1.3, 0),
      ),
      p('Head', 'wood-dark', 'The part you turn. It fits over the square rod.', () =>
        lathe([[0, 1.66], [0.48, 1.66], [0.52, 1.74], [0.44, 1.86], [0.56, 2.1], [0.46, 2.34], [0.2, 2.45], [0, 2.46]]),
      ),
      p('Nut', 'golden', 'Tightening it pulls the burrs closer and makes the pepper finer.', () =>
        group(disc(0.13, 2.46, 2.52), at(ball(0.11), 0, 2.58, 0)),
      ),
    ],
  },
  {
    slug: 'rice-cooker',
    title: 'Rice cooker',
    category,
    article: 'Rice cooker',
    tint: 'pink',
    summary: 'A heater that knows when to stop, by feeling how hot the pot gets.',
    what: 'An automatic appliance with a heat source, a cooking bowl and a thermostat that measures the bowl and controls the heat.',
    parts: [
      p('Body', 'white', 'An insulated case that keeps the heat in and hands safe.', () =>
        group(
          lathe([[0, 0], [1.0, 0], [1.2, 0.2], [1.24, 1.1], [1.14, 1.1], [1.1, 0.24], [0, 0.12]]),
          at(turn(block(0.6, 0.42, 0.12, 0.06, 'grey'), -0.1, 0, 0), 0, 0.5, 1.2),
          at(block(0.16, 0.1, 0.12, 0.03, 'red'), 0, 0.42, 1.27),
        ),
      ),
      p(
        'Thermostat',
        'golden',
        'Presses against the bowl. Once the water is gone the bowl gets hotter, and this switches the heat off.',
        () =>
          group(
            disc(0.16, 0.16, 0.34),
            wire(
              [[0.1, 0.16, 0], [0.4, 0.13, 0.1], [0.6, 0.14, 0.4]],
              0.02,
              'copper',
            ),
          ),
      ),
      p('Heating plate', 'steel', 'A flat element that warms the bowl from below.', () =>
        pipe(0.8, 0.2, 0.2, 0.32),
      ),
      p(
        'Cooking bowl',
        'aluminium',
        'Lifts out for washing. Thin metal passes heat to the rice evenly.',
        () =>
          lathe([[0, 0.36], [0.8, 0.36], [1.02, 0.6], [1.04, 1.16], [1.14, 1.16], [1.14, 1.2], [0.99, 1.2], [0.97, 0.64], [0.78, 0.42], [0, 0.42]]),
      ),
      p('Rice', 'white', 'Swells as it takes up the water, then finishes in the steam.', () =>
        lathe([[0, 0.44], [0.76, 0.44], [0.95, 0.64], [0.95, 0.98], [0.5, 1.08], [0, 1.1]]),
      ),
      p('Lid', 'white', 'Holds the steam in. A small vent lets the extra pressure out.', () =>
        group(
          lathe([[0, 1.24], [1.24, 1.24], [1.18, 1.42], [0.7, 1.58], [0, 1.6]]),
          at(block(0.7, 0.12, 0.26, 0.05, 'grey'), 0, 1.68, 0),
          at(disc(0.09, 0, 0.12, 'black'), 0.7, 1.52, 0),
        ),
      ),
    ],
  },
  {
    slug: 'toaster',
    title: 'Toaster',
    category,
    article: 'Toaster',
    tint: 'sun',
    summary: 'Glowing wires, a spring and a timer, wrapped in a warm metal box.',
    what: 'A small appliance that browns sliced bread with radiant heat, often from elements made of nichrome wire.',
    parts: [
      p('Base', 'black', 'Holds the feet, the crumb tray and the wiring.', () =>
        block(2.3, 0.16, 1.3, 0.07).translateY(0.08),
      ),
      p(
        'Heating elements',
        'lava',
        'Resistance wire wound on flat boards. It glows, and the heat crosses to the bread as light.',
        () =>
          many(3, (i) => {
            const z = (i - 1) * 0.44;
            return many(9, (k) => at(block(1.7, 0.03, 0.03, 0.01), 0, 0.3 + k * 0.12, z));
          }),
        { count: 3 },
      ),
      p(
        'Bread carriage',
        'steel',
        'Lowers the slices and holds them there against a spring until the time is up.',
        () =>
          group(
            many(2, (i) => at(block(1.8, 0.05, 0.1, 0.02), 0, 0.26, i ? 0.22 : -0.22)),
            at(block(0.08, 0.05, 0.6, 0.02), 0.94, 0.26, 0),
            at(block(0.34, 0.12, 0.26, 0.05, 'black'), 1.28, 0.32, 0),
          ),
      ),
      p(
        'Slices',
        'bread',
        'The bread browns as its surface dries and gets hot.',
        () =>
          many(2, (i) => {
            const s = panel(1.5, 1.26, 0.22);
            return board(s, -0.09, 0.09, undefined, 0.02)
              .translateY(0.98)
              .translateZ(i ? 0.22 : -0.22);
          }),
        { count: 2 },
      ),
      p('Shell', 'aluminium', 'Reflects heat back inside. The slots on top guide the bread.', () => {
        const top = holed(
          panel(2.2, 1.2, 0.3),
          panel(1.66, 0.26, 0.05, 0, 0.22),
          panel(1.66, 0.26, 0.05, 0, -0.22),
        );
        return group(
          plate(top, 1.42, 1.5),
          plate(holed(panel(2.2, 1.2, 0.3), panel(2.1, 1.1, 0.25)), 0.16, 1.42),
        );
      }),
    ],
  },
  {
    slug: 'kettle',
    title: 'Electric kettle',
    category,
    article: 'Kettle',
    tint: 'cobalt',
    summary: 'A jug with a heater in its floor and a switch that listens for steam.',
    what: 'A device for boiling water. The electric kind is a small appliance with its own heating element inside.',
    parts: [
      p(
        'Power base',
        'black',
        'Stays plugged in. The kettle lifts off it, so no cord follows you to the cup.',
        () => group(disc(0.92, 0, 0.12, undefined, 0.84), disc(0.16, 0.12, 0.24, 'golden')),
      ),
      p('Heating element', 'steel', 'Sits under the floor of the jug and heats it when current flows.', () =>
        group(disc(0.8, 0.28, 0.33), ring(0.55, 0.06, 0.26, 'copper')),
      ),
      p(
        'Water',
        'water',
        'Warm water rises from the floor and cooler water sinks, so the whole jug heats.',
        () => disc(0.72, 0.42, 1.5, undefined, 0.62),
      ),
      p(
        'Jug',
        'aluminium',
        'Holds the water. The spout is set high, so it does not spill as it boils.',
        () =>
          group(
            lathe(
              [[0, 0.36], [0.82, 0.36], [0.64, 2.0], [0.58, 2.0], [0.75, 0.42], [0, 0.42]],
              undefined,
              OPEN,
            ),
            at(turn(block(0.5, 0.26, 0.3, 0.08), 0, 0, 0.6), -0.74, 1.88, 0),
          ),
      ),
      p(
        'Handle',
        'black',
        'Holds the switch. Steam is led down to it and trips it when the water boils.',
        () =>
          group(
            wire(
              [[0.62, 1.94, -0.2], [1.1, 2.02, -0.34], [1.24, 1.5, -0.4], [1.16, 0.9, -0.36], [0.76, 0.66, -0.24]],
              0.1,
            ),
            at(block(0.2, 0.08, 0.16, 0.03, 'red'), 1.16, 2.1, -0.36),
          ),
        { to: [1.0, 0.7, -0.3] },
      ),
      p('Lid', 'black', 'Keeps the steam inside, so that it reaches the switch.', () =>
        group(
          lathe([[0, 2.03], [0.64, 2.03], [0.58, 2.14], [0, 2.2]]),
          at(block(0.3, 0.12, 0.1, 0.04), 0, 2.24, 0),
        ),
      ),
    ],
  },
] satisfies Thing[];
