# Design references and language

## References

These were opened and looked at in a browser in December 2026.
Awwwards was only seen through search results, so nothing here is credited to it.
Mobbin was used on a free account, which shows only its four latest entries per list.

| Reference | What it does well | What Unfold takes from it |
| --- | --- | --- |
| [DoorDash Design](https://design.doordash.com/) | One saturated colour per tile in mixed shapes, a bag packed over a giant word, heavy uppercase titles, and loose things you can throw about | The strongest influence on the home page: strong flat colours, tiles in mixed shapes, heavy uppercase titles, a container packed over a giant word, and things you can throw. What fills them is Unfold's own: the crate, the word and every object are its own 3D models, shown in the order they come apart. DoorDash's artwork, text, code, loader and scroll-driven scene are not used |
| [Mobbin, latest iOS apps](https://mobbin.com/discover/apps/ios/latest) | Compact segmented control beside plain text tabs, sticky filter bar, captions outside the media | One segmented control for modes. Text filters. Captions below thumbnails, never on them |
| [Mobbin, latest sites](https://mobbin.com/discover/sites/latest) | Large plain-text category index | Categories are words, not icons |
| [Bartosz Ciechanowski, Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | The object floats on the page itself, shaded like line art, with one slider and a pause | The strongest influence on the exhibits: no frame around the model, thin drawn edges, and one scrubber that is always in the same place |
| [Are.na, Explore](https://www.are.na/explore) | Tiny typographic filters, hairlines, uniform tiles | Hairline structure in place of cards |
| [Cosmos, Discover](https://www.cosmos.so/discover) | Centred search, text categories, counts | Search and category filter on one line, with a live count |
| [Godly, now Recent](https://recent.design) | Chip filters over a masonry wall | Avoided at nine objects, where a wall would have been dishonest. At 255, Collections is an even grid with chip filters |
| [Linear](https://linear.app) | Tight type and quiet chrome | Weight and size carry hierarchy, colour does not |
| [Apple, AirPods Pro](https://www.apple.com/airpods-pro/) | The object leads, and motion has a visible pause | An exhibit opens on the object itself. Anything that keeps running has a pause button |
| [Apple, iPhone](https://www.apple.com/iphone/) | Object thumbnails as navigation | Thumbnails are renders of the real models |
| [Rijksmuseum, collection](https://www.rijksmuseum.nl/en/collection) | Search attached to the collection, not to the site header | Search lives on the Collections page |

Motion follows the `emil-design-eng` notes: strong custom ease-out curves, UI transitions under 300 ms, a 0.97 press scale, hover only on fine pointers, and springs for anything a hand can interrupt.
The home page's box is the exception to the 300 ms: its flaps and objects take about half a second, because they are a scene to watch and nothing waits for them.

## The language: a cutaway drawing on a coloured plate

An Unfold screen should read as a plate from a technical atlas that happens to move.

- **One object, one colour.** Each object has a tint. It fills the object's tile, its stage and its dot in the index of parts, so colour says which object you are in. Everything else is white and ink.
- **The object leads.** It stands on its colour with no frame inside the panel, and casts its shadow on it.
- **Panels run close to the window edge.** They share one gutter and one large radius. Text lines up on a second, inner edge.
- **Very large, tight type.** Titles outside the exhibits are heavy, uppercase and red (`.loud`). Exhibits keep quiet ink titles, so the object leads.
- **Tiles come in five shapes.** Squares, circles, scallops, pebbles and wide cards (`shapes.ts`). The caption is always visible below.
- **The home page is things, not claims.** A box of objects, a grid of work, a bench to rummage on, and a receipt that adds it all up from the real data.
- **Controls float.** They are white, on the panel, and never cover a label.
- **Solid, then drawn.** Physically based materials carry the light. A thin graphite edge on every crease carries the form. When a part is chosen, the others lose their surfaces and stay as drawings, so context is never lost.
- **One accent, one meaning.** Within a panel, ultramarine marks what is chosen or the main action. The pen's plastic is the one other blue, because the pen is blue.
- **2D is the same model, not a second picture.** The camera steps back as its lens narrows until depth is gone, so the slider can stop anywhere between object and drawing. Parts stay where they were laid out.
- **The slide rule.** Take apart, cut, build and flatten share one ruled scrubber in one place. Learning it once is enough.
- **The name is an object too.** The logo is six modelled letters under the same light as everything else (`scripts/logo.mjs`, drawn by `Word.astro`). They are rendered grey and coloured in CSS, so one set of pictures serves every colour. The small icon is the U coming out of its box.
- **One typeface.** Instrument Sans, with its width axis narrowed for annotations, as on a drawing.
- **Red and blue in motion are a pair.** They mark fresh and used blood, hot and cold air, or push and pull. The caption under the model says what is happening.
- **Cut faces are hatched**, and shafts and balls are left whole in section, both from drafting practice.

## Tokens

They live in `src/styles/global.css`.

| Token | Value |
| --- | --- |
| Paper, sheet | `#ffffff`, `#f3f2ef` |
| Tint | One per object, set by `[data-object]` |
| Ink, secondary ink, rule | `#23221f`, `#5a574f`, `#dedbd4` |
| Accent | `#2340c7` |
| Loud titles | `#dc330f` |
| Radius | `--r-panel`, `--r-card`, `--r-pill`. A nested corner is the outer one less the padding |
| Gutter, edge | `--gutter` places panels, `--edge` places text |

## Motion

- Camera, explode, cut, build and highlight are each a critically damped spring. A new target keeps the current velocity, so there is no queue to go stale.
- The camera springs the picture it makes, not its position. A part being framed travels in a straight line on screen.
- An object that can move opens moving: its parts come together while it already runs. It pauses where nobody sees it. A link to a part, a view or the parts laid out opens that instead, and reduced motion opens it still.
- Parts leave in stages, in the order they would really come off.
- A turning object keeps the speed it was let go of and slows to a stop. A touch stops it under the finger. Past its limits the view gives a little, then returns.
- The box drops in, its flaps fall open and its objects rise out of it, once. Then each object comes apart and closes again, one after another, to show what the site does. A mouse over one opens it, and a click on the box opens them all. "Pack another box" swaps its eight objects: the old ones sink in quickly, the new ones rise in turn.
- Things on the bench are tossed onto the mat the first time it is seen. They follow the pointer exactly, keep the speed they are thrown at, and stop inside the mat. A thing can be caught in mid-throw. Arrow keys move it without animation.
- The name is set down one letter at a time, and hops when the box is packed again. With a mouse, each letter turns to face the pointer on its own spring.
- The flaps fold in over the old things and open for the new ones.
- Large two-line headings open like a card, hinged where the lines meet. The scroll drives it, so it runs backwards too.
- The footer puts the name back together as the page ends.
- The exhibit on the home page waits in one piece and comes apart when half of it can be seen.
- The tape moves with the scroll, and so does the receipt. Its total counts up once, when the receipt is out.
- In the puzzle a piece stays under the pointer and keeps the speed it is thrown at. Its outline lights up when letting go would place it, and it then springs home. "Place one" does the same for anyone who cannot drag.
- The Daily Puzzle on the home page is a tear-off calendar. Yesterday's leaf drops off once, when it is first seen.
- The Daily Puzzle shows a silhouette until it is solved, then the object turns round once and the result rises in.
- A tile opens its object on hover. Without a pointer, it opens as it scrolls through the middle of the screen.
- Following a tile morphs it into the object's stage, with a cross-document view transition. Browsers without it just load the page. The opt-in is inline in the head, because Chrome often dropped the transition when it had to wait for a stylesheet.
- The title in the box is broken like the objects: its letters come apart under the pointer and close again. They move as springs, because they follow a hand.
- "Warranty ends at this line" tears in two as it scrolls past. The receipt prints its barcode and is stamped once its total stands.
- Nothing on the home page moves by itself for more than a moment. It answers the scroll, the pointer, or plays once.
- Sections are uncovered once as they arrive, up to 60 ms apart. Nothing waits for it, and without JavaScript nothing is hidden.
- The bar has no background until something is under it.
- Reduced motion jumps to the result and keeps the short fades.
- Sound and haptics were left out. Neither explained anything the picture did not.
