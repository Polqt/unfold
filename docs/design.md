# Design references and language

## References

These were opened and looked at in a browser in December 2026.
Awwwards was only seen through search results, so nothing here is credited to it.
Mobbin was used on a free account, which shows only its four latest entries per list.

| Reference | What it does well | What Unfold takes from it |
| --- | --- | --- |
| [Mobbin, latest iOS apps](https://mobbin.com/discover/apps/ios/latest) | Compact segmented control beside plain text tabs, sticky filter bar, captions outside the media | One segmented control for modes. Text filters. Captions below thumbnails, never on them |
| [Mobbin, latest sites](https://mobbin.com/discover/sites/latest) | Large plain-text category index | Categories are words, not chips or icons |
| [Bartosz Ciechanowski, Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | The object floats on the page itself, shaded like line art, with one slider and a pause | The strongest influence: no frame around the model, thin drawn edges, and one scrubber that is always in the same place |
| [Are.na, Explore](https://www.are.na/explore) | Tiny typographic filters, hairlines, uniform tiles | Hairline structure in place of cards |
| [Cosmos, Discover](https://www.cosmos.so/discover) | Centred search, text categories, counts | Search and category filter on one line, with a live count |
| [Godly, now Recent](https://recent.design) | Chip filters over a masonry wall | Avoided. With nine objects a wall would be dishonest |
| [Linear](https://linear.app) | Tight type and quiet chrome | Weight and size carry hierarchy, colour does not |
| [Apple, AirPods Pro](https://www.apple.com/airpods-pro/) | The object leads, and motion has a visible pause | The first screen is the object. Every running animation has a pause button |
| [Apple, iPhone](https://www.apple.com/iphone/) | Object thumbnails as navigation | Thumbnails are renders of the real models |
| [Rijksmuseum, collection](https://www.rijksmuseum.nl/en/collection) | Search attached to the collection, not to the site header | Search lives on the Collections page |

Motion follows the `emil-design-eng` notes: strong custom ease-out curves, UI transitions under 300 ms, a 0.97 press scale, hover only on fine pointers, and springs for anything a hand can interrupt.

## The language: a cutaway drawing

An Unfold screen should read as a plate from a technical atlas that happens to move.

- **The object is the page.** The model has no card, border or background of its own. It stands on the paper and casts a shadow on it.
- **Solid, then drawn.** Physically based materials carry the light. A thin graphite edge on every crease carries the form. When a part is chosen, the others lose their surfaces and stay as drawings, so context is never lost.
- **One accent, one meaning.** Ultramarine marks what is chosen or can be acted on. The pen's plastic is the one other blue, because the pen is blue.
- **The slide rule.** Take apart, cut and build share one ruled scrubber in one place. Learning it once is enough.
- **One typeface.** Instrument Sans, with its width axis narrowed for annotations, as on a drawing.
- **Red and blue in motion are a pair.** They mark fresh and used blood, hot and cold air, or push and pull. The caption under the model says what is happening.
- **Cut faces are hatched**, and shafts and balls are left whole in section, both from drafting practice.

## Tokens

They live in `src/styles/global.css`.

| Token | Value |
| --- | --- |
| Paper, sheet | `#e9e7e2`, `#f5f3ef` |
| Ink, secondary ink, rule | `#23221f`, `#5a574f`, `#cbc7be` |
| Accent | `#2340c7` |
| Radius | 8 outside, 5 inside, so nested corners share a centre |

## Motion

- Camera, explode, cut, build and highlight are each a critically damped spring. A new target keeps the current velocity, so there is no queue to go stale.
- The camera springs the picture it makes, not its position. A part being framed travels in a straight line on screen.
- Parts leave in stages, in the order they would really come off.
- A turning object keeps the speed it was let go of and slows to a stop. A touch stops it under the finger. Past its limits the view gives a little, then returns.
- Reduced motion jumps to the result and keeps the short fades.
- Sound and haptics were left out. Neither explained anything the picture did not.
