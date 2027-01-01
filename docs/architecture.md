# Architecture

Unfold is a static site.
There is no server code, database, account or tracking.

```
src/exhibits/<slug>/           one folder per in-depth exhibit: manifest.ts + geometry.ts
src/things/*.ts                246 light models in 13 files; expand.ts turns each into the same pair
        |            |
   Zod schema        |         parsed at build time: a bad manifest fails the build
        |            |
  Astro pages        |         all text is plain HTML, readable without JavaScript
        |            |
  Exhibit.svelte ----+         loads stage.ts and one chunk of shapes on demand
        |            |
        |         workers      the heart only: its solids are computed off the main thread
        |            |
     Stage <---------+         three.js, springs, picking, labels, 3D to 2D
```

| Path | Job |
| --- | --- |
| `src/exhibits/schema.ts` | The manifest contract, the categories, and the cross-checks |
| `src/exhibits/<slug>/` | One object: words in `manifest.ts`, shape in `geometry.ts` |
| `src/things/` | The light models. `kit.ts` has their shapes, and `expand.ts` works out travel, cutaway and labels |
| `src/engine/stage.ts` | The renderer. It knows nothing about any particular object |
| `src/engine/motion.ts` | The spring and the staging curve |
| `src/engine/puzzle.ts` | Where loose pieces lie, and when one is close enough to snap home |
| `src/engine/geometry.ts` | Parametric helpers: lathes, tubes, timbers, merging |
| `src/engine/sculpt.ts` | Organic solids from blended distance fields |
| `src/components/Exhibit.svelte` | Controls, selection, keyboard, inspector |
| `src/components/Box.astro`, `Bench.astro` | The home page's packed box and the things to throw about |
| `src/daily/` | The Daily Puzzle's rules: the day, the order of the objects, the result and the streak |
| `src/components/Daily.svelte` | The Daily Puzzle's page. It plays in `Exhibit.svelte` |
| `src/pages/puzzles/[slug].json.ts` | One object's data for the Daily Puzzle, so that page need not carry all of them |
| `src/pages/sitemap.xml.ts` | Lists every page, from the same data as the pages |
| `src/layouts/inline.js` | The script and style that must apply before the first paint. The build hashes the script for the content security policy |
| `src/layouts/preloads.js` | Tells an object's page which scripts it will need, so they download side by side |
| `scripts/validate.ts` | Checks that words and geometry describe the same object |

## Decisions

**Plain three.js instead of Threlte.**
The scene is built once from data and driven by springs every frame.
A component tree would add a layer without removing any code.

**One small spring class instead of GSAP.**
Every value here must be interruptible at any moment, which is what a spring does and a timeline does not.
The spring is solved exactly, so a slow frame cannot make it unstable.
Motion keeps real time at any frame rate: a slow device sees fewer pictures, not slow motion.
Springs reach their exact target before the last frame is drawn, so a view that is reset is the same view.
The one exception is `settle()` in `src/components/physics.ts`, for things that were thrown: it is allowed to overshoot, and it is solved exactly too.

**Geometry is code.**
Nothing is downloaded or licensed.
A whole exhibit's shape is 2 to 6 kB compressed.

**Organic shapes are distance fields.**
The heart and the eye blend simple solids and turn the result into a mesh on the reader's device (`src/engine/sculpt.ts`).
The heart's solids are shared between up to four workers, so the page still answers while a heart is being made.
If workers are not available, the same code runs on the main thread, one solid at a time.
The work itself is not free, so two still pictures draw together on the stage until the model is ready.

**The camera moves out before the parts do.**
When an object comes apart, the camera settles in 0.25 seconds and the parts take longer, so none of them leaves the canvas on the way.

**Light models load by group.**
All 246 were once a single chunk of 318 kB.
They are now 13 chunks of 15 to 32 kB, and a page loads the one that holds its object.

**The address holds the view.**
`view`, `at`, `side` and `apart` are query fields, and the chosen part is the fragment.
The page checks each one and ignores what it does not recognise.
The address is replaced, not pushed, so Back still leaves the page.

**Scripts are allowed by hash.**
Astro writes the content security policy into each page, with a hash for every inline script.
Styles in attributes are allowed, because the tints, tiles and labels set them.
`frame-ancestors` does not work in a page, so it is sent as a header from `public/_headers`.

**Draw on demand.**
The loop stops when every spring is at rest.
The 24 objects that open in Motion keep it running until they are paused or scrolled out of view.
Shadows are redrawn only when the object changes shape, not when the camera moves.

**Shadow shaders are compiled by hand.**
`compileAsync` in three.js prepares the shaders of the picture but not those of the shadows.
The first draw then built them on the spot and held the page.
`shadowShaders()` in the stage prepares them with the rest.

**One mesh per group of pieces that move together.**
The house first ran at 23 fps on the throttled phone profile, with about 400 draw calls.
Merging its timbers and removing repeated passes took it to 52.
The bridge had the same fault, and merging pieces of one finish cut it from 129 draw calls to 45.

**Section faces without stencil passes.**
Back faces are painted flat and hatched where the cut exposes them.
This assumes that parts do not pass through each other.

**WebGL, not WebGPU.**
Nothing here needs WebGPU, and WebGL reaches more devices.

## Failure behaviour

- Without JavaScript, the page shows the picture and all the text, sources included.
- Without WebGL, or if the 3D code fails to load, the same text stays, with a still picture and a short explanation.
- While the model is loading, two still pictures draw together on the stage, and the model takes over from them.
- If the browser takes the graphics context away, the stage rebuilds its lighting when the context returns. After three seconds without it, the page shows the still picture and suggests a reload.
- Leaving a page disposes of the geometry, materials, environment and shadow maps, and the renderer.
