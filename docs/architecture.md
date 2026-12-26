# Architecture

Unfold is a static site.
There is no server code, database, account or tracking.

```
manifest.ts + geometry.ts      one folder per exhibit
        |            |
   Zod schema        |         parsed at build time: a bad manifest fails the build
        |            |
  Astro pages        |         all text is plain HTML, readable without JavaScript
        |            |
  Exhibit.svelte ----+         loads stage.ts and one geometry chunk on demand
        |
     Stage                     three.js, springs, picking, labels
```

| Path | Job |
| --- | --- |
| `src/exhibits/schema.ts` | The manifest contract, the 14 categories, and the cross-checks |
| `src/exhibits/<slug>/` | One object: words in `manifest.ts`, shape in `geometry.ts` |
| `src/engine/stage.ts` | The renderer. It knows nothing about any particular object |
| `src/engine/motion.ts` | The spring and the staging curve |
| `src/engine/geometry.ts` | Parametric helpers: lathes, tubes, timbers, merging |
| `src/engine/sculpt.ts` | Organic solids from blended distance fields |
| `src/components/Exhibit.svelte` | Controls, selection, keyboard, inspector |
| `scripts/validate.ts` | Checks that words and geometry describe the same object |

## Decisions

**Plain three.js instead of Threlte.**
The scene is built once from data and driven by springs every frame.
A component tree would add a layer without removing any code.

**One small spring class instead of GSAP.**
Every value here must be interruptible at any moment, which is what a spring does and a timeline does not.
The spring is solved exactly, so a slow frame cannot make it unstable.
Motion keeps real time at any frame rate: a slow device sees fewer pictures, not slow motion.

**Geometry is code.**
Nothing is downloaded or licensed.
A whole exhibit's shape is 2 to 6 kB compressed.

**Organic shapes are distance fields.**
The heart and the eye blend simple solids and turn the result into a mesh on the reader's device (`src/engine/sculpt.ts`).
Each solid is built in its own task, so the page still answers while a heart is being made.
The work itself is not free: it is the slowest start of the nine.

**Draw on demand.**
The loop stops when every spring is at rest.
Shadows are redrawn only when the object changes shape, not when the camera moves.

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
- If the browser takes the graphics context away, the stage rebuilds its lighting when the context returns. After three seconds without it, the page shows the still picture and suggests a reload.
- Leaving a page disposes of the geometry, materials, environment and shadow maps, and the renderer.
