# Unfold

[![CI](https://github.com/Polqt/unfold/actions/workflows/ci.yml/badge.svg)](https://github.com/Polqt/unfold/actions/workflows/ci.yml)

The world, disassembled.
An interactive encyclopedia where every object comes apart, and every part explains itself.

**[unfold-world.pages.dev](https://unfold-world.pages.dev)**

![A human heart cut open while it beats, with blood moving through its chambers](docs/screenshots/d-heart.png)

There are 255 objects.
Nine are covered in depth:

| Field                     | Exhibit              | What you can watch                                                   |
| ------------------------- | -------------------- | -------------------------------------------------------------------- |
| Biology and anatomy       | Human heart          | Blood passing through four chambers as the valves open and shut      |
| Biology and anatomy       | Human eye            | The lens changing shape to focus near and far                        |
| Aerospace                 | Turbofan engine      | Two shafts turning at once, and air splitting round the core         |
| Infrastructure            | Suspension bridge    | A truck's weight travelling to the ground, and the building sequence |
| Electronics and computing | Processor and cooler | Heat leaving a chip through boiling water                            |
| Carpentry                 | Dovetail drawer      | Joints that lock when pulled, and the assembly sequence              |
| Electrical engineering    | Brushed DC motor     | A switch that the motor works by turning                             |
| Everyday objects          | Ballpoint pen        | Ink carried round a ball a millimetre wide                           |
| Architecture              | Timber-frame house   | A frame raised piece by piece, or sliced to see how it stands        |

The other 246 are light models, from a hamburger to a Saturn V: they come apart into their main parts and can be cut in half, with a line about each part and one source.

Pull each of the nine apart, then cut it open, watch it run or build it step by step, whichever explains that object.
Press 2D to flatten any object into a drawing of its front, side or top, or Puzzle to put it back together yourself.
Sixteen of the light models move too, such as the planetary gears, the gyroscope and the windmill.
Choose any part of the nine to read what it does, how it is made, why it has that shape and how it fails.
The address follows what you do, so a shared link opens the same view: the mode, how far it is open, and the chosen part.
[One object a day](https://unfold-world.pages.dev/daily) is a puzzle that is the same for everyone. Your time and your streak stay on your device.
Share opens the phone's own share sheet, or copies the link on a computer.

![The metronome in Puzzle mode, its six loose parts around the outline they belong in](docs/screenshots/d-puzzle.png)

| A turbofan taken apart                                                       | On a phone                                                                                |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![The turbofan engine exhibit, taken apart](docs/screenshots/d-turbofan.png) | <img src="docs/screenshots/m-eye.png" alt="The human eye exhibit on a phone" width="260"> |

## How it works

Unfold is a static site with no server code, database, accounts or tracking.
An exhibit is a folder with two files: `manifest.ts` holds the words, sources and structure, and `geometry.ts` holds the shape.
The engine renders any valid pair and knows nothing about particular objects.

```mermaid
flowchart LR
  M[manifest.ts] --> Z{Zod schema<br>at build time}
  Z -->|invalid| F[Build fails]
  Z -->|valid| H[Astro page<br>readable without JavaScript]
  H --> E[Exhibit.svelte<br>controls and inspector]
  E -->|loaded on demand| S[Stage<br>three.js and springs]
  G[geometry.ts] -->|one chunk per exhibit| S
  T[src/things] -->|13 chunks, one per page| S
```

### Decisions and their costs

| Decision                                     | Why                                                                                            | Cost                                                                                           |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Text is HTML first, 3D second                | Pages can be read and indexed without JavaScript or WebGL                                      | Two representations must agree, so `bun run validate` compares them                            |
| Geometry is code, not model files            | 2 to 6 kB compressed per exhibit, no asset licences, and shapes can be reviewed in a diff      | Organic shapes are computed on the reader's device: the heart uses up to four workers to do it |
| Plain three.js, no scene framework           | The scene is built once from data, so a component tree would add a layer and remove nothing    | The engine handles its own disposal and picking                                                |
| Exactly solved springs, no animation library | Every motion can be interrupted and reversed, and a slow frame cannot make it unstable         | There is no timeline tool for scripted sequences                                               |
| Frames are drawn on demand                   | No frames are drawn while a model is at rest                                                   | Every change of state has to wake the loop                                                     |
| Pieces that move together share one mesh     | Together with removing repeated passes, took the house from 23 to 52 fps on the slowed profile | A merged piece cannot be selected on its own                                                   |

[Architecture](docs/architecture.md) has the full reasoning and the failure behaviour.

## Run it

You need [Bun](https://bun.sh) and Node 22 or later.

```sh
bun install
bun run dev
```

| Command                                     | Does                                                                   |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| `bun run build`                             | Builds the static site into `dist`                                     |
| `bun run lint`, `check`, `test`             | Lint, types, unit tests                                                |
| `bun run validate`                          | Checks that text, sources and geometry agree                           |
| `bun run e2e`                               | Browser journeys. Build first, then run `bunx playwright install` once |
| `bun run measure [url] [slug...]`           | Frame rate, load time and transfer size                                |
| `bun run shots [url] [name...]`             | Retakes the pictures in `docs/screenshots` from a running site         |
| `bun run thumbs <slug>`, `inventory`        | Renders an object's thumbnails, and rewrites `docs/exhibits.md`        |
| `bun run logo`                              | Redraws the logo, icons and sharing picture. Needs `bun run dev`       |
| `bun run new <slug> "<Title>" "<Category>"` | Starts a new exhibit                                                   |

## Where things are

```
src/exhibits/schema.ts     the manifest contract
src/exhibits/<slug>/       one object: manifest.ts and geometry.ts
src/things/                light models, several to a file
src/engine/                stage, springs, geometry helpers, materials, labels
src/components/            exhibit controls and inspector
src/pages/                 Astro routes
scripts/                   validation, scaffolding, thumbnails, screenshots, measurement
tests/                     unit tests and browser journeys
```

## Add an exhibit

```sh
bun run new dovetail-joint "Dovetail joint" "Carpentry and Tools"
```

Fill in the two files, give the object a background colour in `src/styles/global.css`, then run `bun run validate`.
The engine, pages, navigation and sitemap need no change.
Validation rejects unknown citations, parts without geometry, parent cycles, unfinished text and models over 150,000 triangles.
See [Adding an exhibit](docs/authoring.md).

## Quality

CI runs lint, types, unit tests, validation, the build and the browser journeys on every push to `main` and every pull request.
The journeys cover keyboard-only use, reduced motion, pages without JavaScript or WebGL, a lost graphics context, eight screen sizes from 320 to 1920 pixels, and automated accessibility rules.
They also open every light model on a small screen, and check links to an exact view, the content security policy and the sitemap.

| Measured on the live site | Desktop, 1440 by 900 | Phone-sized screen, CPU slowed 4 times |
| ------------------------- | -------------------- | -------------------------------------- |
| Average frame rate        | 60 fps               | 51 to 60 fps                           |
| Model ready               | 0.6 to 1.7 s         | 1.5 to 2.9 s                           |
| Transfer per exhibit      | 425 to 505 kB        | 425 to 505 kB                          |

These cover the nine in-depth exhibits, one run each, on a desktop computer and not on a real phone.
[Verification](docs/verification.md) has the method, the variation between runs and the failures found on the way.

## Known limits

- The text was drafted with AI from the listed sources, and no specialist has reviewed it. Many of the sources are Wikipedia articles.
- The models are simplified for teaching and are not engineering drawings. Each exhibit says what its model leaves out.
- Nothing has been tested on a real phone or by a screen reader user.
- The slowed profile does not hold a steady 60 fps.

## More

- [Design references and language](docs/design.md)
- [Published exhibits, sources and attribution](docs/exhibits.md)
- [Launch note and backlog](docs/launch.md)

## Licence

Code, models and text are under the [MIT licence](LICENSE).
Instrument Sans is under the SIL Open Font License.
