# Verification

Checked on 2027-01-01 on one Windows desktop, on a local production build.
The Daily Puzzle is newer than the deployed commit, `1cafb8c`, so it was checked on the local build only.

An earlier commit, `f43dde4`, was also checked on https://unfold-world.pages.dev.
Against production the browser journeys passed 247 of 248.
The one failure was the link check, which fetched 258 pages one by one and ran out of its 30 seconds.
No link was broken: every page in the sitemap answered 200.
The test now fetches eight pages at a time, and passed 3 times out of 3 against production.

## Checks

| Check | Command | Result |
| --- | --- | --- |
| Lint | `bun run lint` | Pass |
| Types | `bun run check` | Pass, 0 errors |
| Unit tests | `bun run test` | 289 of 289 |
| Text, sources and geometry agree | `bun run validate` | 9 exhibits and 246 light models valid |
| Production build | `bun run build` | 260 pages |
| Browser journeys, Chromium | `bun run e2e` | 265 of 265 |
| Browser journeys, Firefox and WebKit | `bun run e2e` | 12 of 12 |

On GitHub Actions, [run 53157849309](https://github.com/Polqt/unfold/actions/runs/53157849309) passed every check for commit `1cafb8c`, the one that is live.

The journeys cover:

- selecting every part of the nine in-depth exhibits
- every light model, opened, closed, cut and drawn flat on a small screen
- taking apart and reassembling, including when interrupted
- the parts of one long object, the katana, staying inside the canvas while the camera moves
- mode changes in any order, and isolating a part
- the construction sequence
- objects that move starting by themselves, and stopping where nobody sees them, for an in-depth exhibit and for a light model
- putting an object back together by hand and with help
- the Daily Puzzle: solving it by hand and with help, the streak, sharing the result, and a puzzle that does not load
- the box on the home page: packing another one, and poking it
- links that open an exact view, including links with nonsense in them
- the sitemap, the content security policy and every internal link
- keyboard-only use and reduced motion
- no JavaScript, no WebGL, and a graphics context that is lost and returned
- the layout of 18 pages at eight sizes from 320 to 1920 pixels wide, including a phone held sideways
- automated accessibility rules (axe) on 29 page states

Firefox and WebKit run the six main journeys.
Chromium runs all of them.
In an earlier full run that day three tests failed.
Two were the tests themselves: one did not expect `/daily` in the sitemap, the other measured contrast while the card was still changing color.
The third, a Firefox journey, ran out of time while six browsers shared the computer; it then passed 5 times out of 5.
The numbers above are from the full run after that, with four browsers at a time.
Of the 277 tests, 144 are the layout checks: 18 pages at 8 sizes each.
The light models share one page template, so the layout checks at eight sizes take a few of them and not all 246.

## Failures found on the way

### The heart was slow to appear

The surfaces of the heart are computed in the browser, and that work blocked the page.
It now runs in up to four workers, with the old path kept for browsers that cannot start them.
The two were compared on the same build, five loads each, taken in turn:

| Median time until the heart is ready | Without workers | With workers |
| --- | --- | --- |
| 1440 by 900 | 784 ms | 467 ms |
| 390 by 844, CPU slowed 4 times | 4055 ms | 1563 ms |

On the slowed profile the longest time the page could not respond fell from about 3 s to 0.7 s.
The slowdown applies to the page and not to the workers, so a slow phone will gain less than the second row shows.
The exhibit now shows its picture until the model is ready, so the stage is no longer empty.

### The heart froze when Motion was clicked

The picture stood still for more than half a second on each click, although the page itself was idle.
Moving parts rewrite their buffers on every frame, and three.js writes over the buffer in place.
On Windows the browser draws through Direct3D, which waited for the graphics card to finish with the old contents first.
Each write now gets fresh memory, so nothing waits.
The first click also compiled a shader, which is now done before the model appears.

Longest gap between two frames after a click on Motion, old build against new, on the same computer:

| Exhibit | CPU | Before | After |
| --- | --- | --- | --- |
| Heart | full speed | 762 ms | 18 ms |
| Heart | slowed 4 times | 575 ms | 40 ms |
| Turbofan | full speed | 626 ms | 18 ms |
| Turbofan | slowed 4 times | 571 ms | 32 ms |

The suspension bridge and the processor cooler froze in the same way and no longer do.
At full speed the heart is also on screen about 0.3 s sooner, 1.3 s instead of 1.6 s.
With the CPU slowed 4 times it is about 0.15 s later, 2.2 s instead of 2.1 s, because the shaders are compiled first.
A test checks that running an object neither compiles a shader nor writes over a buffer in place.

### The heart waited for a click

An object with Motion opened still, after its parts took more than two seconds to come together.
Now it runs from the first frame, and the parts of every object come together in half the time.
Median of seven loads each at 1440 by 900, old build against new, taken in turn on the same computer:

| Heart | Before | After |
| --- | --- | --- |
| On screen | 754 ms | 690 ms |
| In one piece | 2921 ms | 1507 ms |
| Beating | after a click | from the first frame |

The longest gap between two frames while it opens is 33 ms in both.

### The page froze as an object opened

On a first visit the whole page stood still for a moment just before or after the model appeared.
There were two causes.
The shaders that draw the reflected room were built one after another, each one holding the page.
Now they are built side by side with the others before anything is drawn.
Then the Windows graphics driver goes on compiling for about 200 ms after it reports that it is done, and a draw in that time holds the page until it ends.
Now the first frame waits those 200 ms, and the page keeps moving.

The longest frame around the opening, in a fresh browser on Intel UHD graphics with Direct3D 11, on 2026-12-31:

| Page | Before (production) | After (local build) |
| --- | ---: | ---: |
| Human heart, 3 runs each | 195 to 208 ms | 63 to 77 ms |
| Hamburger, 3 runs each | 194 to 208 ms | 62 to 63 ms |
| Home, scrolling to the model, 4 runs each | 409 to 569 ms | 125 to 257 ms |

What remains on the home page is mostly the engine starting and the model being built.
On a repeat visit the pause is still 200 ms, because WebGL has no signal for when the driver is really done.

### Nothing stands still while an object opens, on 2026-12-31

A model takes about a second to build, and the picture shown in the meantime stood still.
Two pictures now draw together from the first frame, and the model takes over from them.
They are CSS animations of transform and opacity, so building the model does not hold them up.
Hovering or pressing a link in Chrome and Edge also starts the next page early. Safari and Firefox ignore that hint.

Filmed from a click on the heart's card, on a desktop screen, one run: the longest time without a new picture was 167 ms, at the moment the model took over.
Before, the picture did not visibly change from about 0.35 s to 1.45 s after the click.
The model itself is still ready about 1.2 s after the click.
People who ask for reduced motion get the still picture as before.

### The freeze before an object came apart, on 2027-01-01

The model was ready, then the page held still just before it moved.
The cause was the shadows: three.js compiles the shaders of the picture ahead of time, but not those of the shadows, so the first draw built them.
Now they are prepared with the others.
Before the first parts move, the stage is also set up in separate steps, so that no single one holds the page for long.

The human heart, in a fresh browser on Intel UHD graphics with Direct3D 11:

| | Before, 4 runs | After, 5 runs |
| --- | ---: | ---: |
| Longest task while setting up | about 98 ms in every run | 35 to 42 ms |
| Longest gap at the first draw | 79 to 108 ms in 2 runs | under 50 ms in 3 runs, 83 and 90 ms in 2 |

The two slower runs are not explained.
One run also lost 204 ms while the browser created the graphics context, which the page does not control.

The page of an object now also names the scripts it needs in its head.
On a slowed connection of 4 Mbit/s with 150 ms of delay, the model was ready about 0.5 s sooner in 7 of 12 runs and 0.05 to 0.1 s sooner in the rest.

### Parts left the canvas while coming apart

At full slider some parts went up to 94 pixels past the edge.
There were two causes.
The parts settled in 0.45 s and the camera in 0.9 s, so the parts arrived first.
The camera also stood 3% too close for the finished layout.
The camera now follows the parts and the distance is computed from their real extent.
A test follows the parts of the katana, the worst case, on every frame.

On a phone held sideways, 21 objects still reached 5 to 23 pixels behind the title or the controls.
The camera kept at least 30% of the canvas free for the model, more than a short screen has left, and it ignored that the free space is off centre.
The fit now uses the exact free space, off centre, with a floor of 15%.
A sweep of all 255 objects at full slider found none over an edge at 667 by 375 and at 320 by 640.
At 844 by 390 two objects, the floppy disk and the slide rule, touch the edge of the plate by about 1 pixel.
A test covers four of the worst cases.

### The last frame was not quite the final one

The keyboard test failed about half of the time, with the camera 0.01 units from where it started.
The loop drew the last frame and only then moved the springs to their exact targets.
It now does this before drawing.
The test passed 12 times out of 12 with a tolerance of 0.000001.

### A lost graphics context

The first run against production, then at another address, passed 33 of 34.
The browser lost its graphics context during one test, and the page then said that WebGL was turned off, which was wrong, and never recovered.
The same test passed 8 times out of 8 when repeated, so what made the browser drop the context is not known.
The page now restores the model when the browser returns the context.
If it does not return within three seconds, the page shows the still picture and suggests a reload.
A new test forces the loss and compares the picture before and after.
That test fails if the lighting is not rebuilt.

### Slow motion on slow devices

The first CI runs failed because models did not come to rest within 25 seconds.
CI has no GPU, and the engine advanced motion by at most 64 ms per frame, so below 16 frames per second everything played in slow motion.
Frames longer than 400 ms were also ignored when deciding to lower the resolution.
Motion now keeps real time, and only a lone hitch is shortened.
With software drawing and the CPU slowed 6 times, the motor came to rest in 4.8 seconds instead of 11.7.
No test timeout was changed.

Firefox failed for a different reason: without a GPU or a display it does not offer WebGL, and the page correctly showed its still picture.
CI now gives Firefox a virtual display and allows software drawing.

### Labels past the edge

With 23 parts, the turbofan's top row of labels ran off the left of a 1440-pixel screen.
Labels now use as many rows as they need, and a unit test checks that they stay inside and do not touch.

### Tests that visited every page

The first CI run with nine exhibits failed in five tests: four layout checks and the link check.
Each opened every page within one 90-second limit, which no longer fitted without a GPU.
The layout check is now one test per page and size.
The link check blocks scripts, because the links are in the HTML, and fetches each page once; it finds the same 279 links.
No assertion or time limit was changed.

### A Firefox timeout

One local Firefox run of the main journey timed out while a game was using the same GPU.
It has not happened again, and the cause was not confirmed.

### The home page painted later than before

The box on the home page falls into place, and it first did so while fading in.
A browser counts an invisible element as not painted, so the largest paint on the slowed phone profile went from 332-396 ms to 524-600 ms.
The box now falls without the fade, and the largest paint is 236-332 ms again.

## Performance

### The home page, on 2026-12-30

Three loads each of the local build in Chromium with a window, on a 144 Hz screen.
The phone row is the same computer with a 390 by 844 screen and the CPU slowed 4 times.

| Screen | p95 frame, opening | p95 frame, scrolling | Largest paint | Layout shift | Files |
| --- | --- | --- | --- | --- | --- |
| 1440 by 800 | 7.3 to 7.7 ms | 7.7 to 13.8 ms | 104 to 292 ms | 0.0014 | 2697 kB |
| phone, slowed | 7.1 to 13.8 ms | 20.9 ms | 236 to 332 ms | 0.0035, once 0.10 | 1646 kB |

The live version, without the new motion, scrolls at the same 20.7 to 20.8 ms on the slowed profile.
In both versions one frame takes 0.4 to 0.8 s there while scrolling, when the model on the page starts.
The layout shift of 0.10 came once, and not in 10 more loads of the local build, three of them with the fonts, pictures or scripts held back.
Its cause is not known.

### In production, on 2026-12-30

Measured with `bun run measure https://unfold-world.pages.dev` in headless Chromium on one Windows desktop, one run each.
The phone rows are the same computer with a 390 by 844 screen at 3x and the CPU slowed 4 times.
They are not measurements from a phone.

| Exhibit | Screen | Average fps | p95 frame | Largest paint | Model ready | Transfer |
| --- | --- | --- | --- | --- | --- | --- |
| Pen | 1440 by 900 | 60 | 16.7 ms | 632 ms | 1.7 s | 462 kB |
| Motor | 1440 by 900 | 60 | 16.7 ms | 320 ms | 0.6 s | 474 kB |
| House | 1440 by 900 | 60 | 16.7 ms | 380 ms | 0.7 s | 504 kB |
| Heart | 1440 by 900 | 60 | 16.8 ms | 540 ms | 1.4 s | 505 kB |
| Eye | 1440 by 900 | 60 | 16.8 ms | 384 ms | 1.6 s | 486 kB |
| Turbofan | 1440 by 900 | 60 | 16.8 ms | 568 ms | 1.0 s | 463 kB |
| Processor and cooler | 1440 by 900 | 60 | 16.8 ms | 404 ms | 1.0 s | 487 kB |
| Bridge | 1440 by 900 | 60 | 16.7 ms | 268 ms | 0.7 s | 491 kB |
| Drawer | 1440 by 900 | 60 | 16.7 ms | 480 ms | 0.9 s | 425 kB |
| Pen | phone, slowed | 59 | 16.8 ms | 712 ms | 1.5 s | 462 kB |
| Motor | phone, slowed | 51 | 33.4 ms | 832 ms | 1.9 s | 474 kB |
| House | phone, slowed | 55 | 33.4 ms | 736 ms | 2.0 s | 503 kB |
| Heart | phone, slowed | 56 | 33.3 ms | 656 ms | 2.4 s | 505 kB |
| Eye | phone, slowed | 57 | 33.3 ms | 864 ms | 2.7 s | 486 kB |
| Turbofan | phone, slowed | 60 | 16.8 ms | 704 ms | 2.5 s | 463 kB |
| Processor and cooler | phone, slowed | 58 | 16.8 ms | 768 ms | 2.9 s | 488 kB |
| Bridge | phone, slowed | 54 | 33.3 ms | 500 ms | 1.9 s | 491 kB |
| Drawer | phone, slowed | 55 | 33.3 ms | 892 ms | 1.8 s | 425 kB |

No frames were drawn while a model was at rest.
The local runs below were slower in frames per second for most slowed rows, so differences of a few frames are noise.

### The same build locally, on 2026-12-30

Measured with `bun run measure http://localhost:4600` in headless Chromium on the same desktop, one run each, with the GPU otherwise idle.
The phone rows are the same computer with a 390 by 844 screen at 3x and the CPU slowed 4 times.
They are not measurements from a phone.
The files came from the same computer, so the largest paint and the time until the model is ready leave out the network.
Do not compare those two columns with the production tables, which were measured over the internet.

| Exhibit | Screen | Average fps | p95 frame | Largest paint | Model ready | Transfer |
| --- | --- | --- | --- | --- | --- | --- |
| Pen | 1440 by 900 | 60 | 16.7 ms | 292 ms | 1.4 s | 458 kB |
| Motor | 1440 by 900 | 60 | 16.8 ms | 108 ms | 0.4 s | 472 kB |
| House | 1440 by 900 | 60 | 16.8 ms | 124 ms | 0.4 s | 503 kB |
| Heart | 1440 by 900 | 60 | 16.7 ms | 104 ms | 0.6 s | 504 kB |
| Eye | 1440 by 900 | 60 | 16.8 ms | 112 ms | 1.2 s | 485 kB |
| Turbofan | 1440 by 900 | 60 | 16.8 ms | 116 ms | 0.5 s | 463 kB |
| Processor and cooler | 1440 by 900 | 60 | 16.8 ms | 120 ms | 0.6 s | 487 kB |
| Bridge | 1440 by 900 | 60 | 16.7 ms | 116 ms | 0.4 s | 489 kB |
| Drawer | 1440 by 900 | 60 | 16.7 ms | 124 ms | 0.3 s | 421 kB |
| Pen | phone, slowed | 56 | 33.3 ms | 472 ms | 1.3 s | 458 kB |
| Motor | phone, slowed | 56 | 33.3 ms | 340 ms | 1.4 s | 472 kB |
| House | phone, slowed | 51 | 33.4 ms | 372 ms | 1.7 s | 503 kB |
| Heart | phone, slowed | 52 | 33.4 ms | 408 ms | 1.7 s | 504 kB |
| Eye | phone, slowed | 57 | 33.2 ms | 364 ms | 2.2 s | 485 kB |
| Turbofan | phone, slowed | 48 | 33.4 ms | 420 ms | 2.3 s | 463 kB |
| Processor and cooler | phone, slowed | 55 | 33.3 ms | 312 ms | 2.5 s | 487 kB |
| Bridge | phone, slowed | 51 | 33.4 ms | 376 ms | 1.9 s | 489 kB |
| Drawer | phone, slowed | 56 | 33.3 ms | 396 ms | 1.0 s | 421 kB |

None of the nine holds a steady 60 fps when slowed; the turbofan is the lowest at 48.
On 2026-12-29 two light models, the katana and the umbrella, gave 59 to 60 fps in both profiles.
No frames were drawn while a model was at rest.

Pages transfer 421 to 504 kB, against 301 to 375 kB before the redesign.
A day earlier it was 514 to 706 kB, mostly because of the pictures of the three objects suggested below the model.
Those now come in a second, smaller size.
They load lazily, and the model does not wait for them.

### The older version, in production on 2026-12-27

Measured on production, before the light models and the redesign, with `bun run measure <url>` in headless Chromium on one Windows desktop with a GPU, one run each.
The phone rows are the same computer with a 390 by 844 screen at 3x and the CPU slowed 4 times.
They are not measurements from a phone.
A game was running and the GPU was 50 to 64% busy before each run, so an idle computer may do better.
The network was also slower than usual, which affects the largest paint and the time until the model is ready.

| Exhibit | Screen | Average fps | p95 frame | Largest paint | Model ready | Transfer |
| --- | --- | --- | --- | --- | --- | --- |
| Pen | 1440 by 900 | 60 | 16.7 ms | 932 ms | 2.7 s | 301 kB |
| Motor | 1440 by 900 | 60 | 16.8 ms | 404 ms | 1.0 s | 313 kB |
| House | 1440 by 900 | 60 | 16.7 ms | 752 ms | 2.0 s | 375 kB |
| Heart | 1440 by 900 | 60 | 16.7 ms | 428 ms | 2.6 s | 321 kB |
| Eye | 1440 by 900 | 60 | 16.8 ms | 968 ms | 3.8 s | 304 kB |
| Turbofan | 1440 by 900 | 60 | 16.7 ms | 432 ms | 1.8 s | 320 kB |
| Processor and cooler | 1440 by 900 | 60 | 16.7 ms | 636 ms | 2.2 s | 318 kB |
| Bridge | 1440 by 900 | 60 | 16.7 ms | 688 ms | 2.0 s | 371 kB |
| Drawer | 1440 by 900 | 60 | 16.8 ms | 784 ms | 2.0 s | 309 kB |
| Pen | phone, slowed | 52 | 33.4 ms | 772 ms | 2.8 s | 301 kB |
| Motor | phone, slowed | 48 | 33.4 ms | 876 ms | 3.7 s | 313 kB |
| House | phone, slowed | 44 | 33.5 ms | 896 ms | 3.8 s | 375 kB |
| Heart | phone, slowed | 44 | 33.4 ms | 920 ms | 11.6 s | 321 kB |
| Eye | phone, slowed | 45 | 33.4 ms | 808 ms | 6.0 s | 304 kB |
| Turbofan | phone, slowed | 47 | 33.4 ms | 788 ms | 5.0 s | 320 kB |
| Processor and cooler | phone, slowed | 40 | 50.0 ms | 988 ms | 7.4 s | 318 kB |
| Bridge | phone, slowed | 43 | 33.4 ms | 808 ms | 5.2 s | 371 kB |
| Drawer | phone, slowed | 48 | 33.4 ms | 856 ms | 2.6 s | 309 kB |

None of the nine holds a steady 60 fps when slowed, and the processor and cooler is the lowest at 40.
Runs vary: on an earlier day without the game, the slowed pen gave 53 to 60 fps over four runs, the motor 49 to 60 and the house 43 to 56.
No frames were drawn while a model was at rest.

## Known limits

- On 2027-01-01 one Firefox run of "taking apart is reversible" found a difference of 0.21 while the computer was busy. It passed 13 of 13 times when repeated, and the cause is not known.
- On a phone held sideways at 844 by 390, the floppy disk and the slide rule reach about 1 pixel past the edge of the plate at full slider.
- Nothing was tested on a real phone, or by a screen reader user. Automated rules find only some accessibility problems.
- The text was drafted with AI from the listed sources. No specialist has reviewed it.
- Many of the sources are Wikipedia articles.
- The models are simplified, and each exhibit says how.
- Mobbin was viewed with a free account, which shows only part of its library. Awwwards was not visited.
- The text of the in-depth exhibits was checked against its sources in part. Most light models were not. [The fact check](research/fact-check.md) lists what was covered.
