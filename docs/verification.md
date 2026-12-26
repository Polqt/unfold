# Verification

Checked on 2026-12-27 against https://unfold-world.pages.dev, deployment `3cae9617`, built from commit `0967a21`.

## Checks

| Check | Command | Result |
| --- | --- | --- |
| Lint | `bun run lint` | Pass |
| Types | `bun run check` | Pass, 0 errors, 0 warnings |
| Unit tests | `bun run test` | 26 of 26 |
| Text, sources and geometry agree | `bun run validate` | 9 exhibits valid |
| Production build | `bun run build` | 13 pages |
| Browser journeys, local build | `bun run e2e` | 143 of 143 |
| Browser journeys, production | `SITE=<url> bun run e2e` | 143 of 143 |
| All of the above except production, on GitHub Actions | [run 51974880862](https://github.com/Polqt/unfold/actions/runs/51974880862) | Pass |

The journeys cover:

- selecting every part of every exhibit
- taking apart and reassembling, including when interrupted
- mode changes in any order, and isolating a part
- the construction sequence
- keyboard-only use and reduced motion
- no JavaScript, no WebGL, and a graphics context that is lost and returned
- the layout of every page at eight sizes from 320 to 1920 pixels wide, including a phone held sideways
- automated accessibility rules (axe) on every page
- every internal link

Firefox and WebKit run the two main journeys.
Chromium runs all of them.
Of the 143 tests, 104 are the layout checks: 13 pages at 8 sizes each.

## Failures found on the way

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

## Performance

Measured on production with `bun run measure <url>` in headless Chromium on one Windows desktop with a GPU, one run each.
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

- The heart takes 11.6 seconds to appear on the slowed profile, because its surfaces are computed in the browser. Until then the stage is empty and only the text can be read. The still picture appears only without JavaScript or when the model cannot be shown.
- Nothing was tested on a real phone, or by a screen reader user. Automated rules find only some accessibility problems.
- The text was drafted with AI from the listed sources. No specialist has reviewed it.
- Many of the sources are Wikipedia articles.
- The models are simplified, and each exhibit says how.
- Mobbin was viewed with a free account, which shows only part of its library. Awwwards was not visited.
- The site sends a `frame-ancestors` policy but not a full content security policy.
