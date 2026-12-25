# Verification

Checked on 2026-12-25 against https://unfold-world.pages.dev, deployment `65963aee`.

## Checks

| Check | Command | Result |
| --- | --- | --- |
| Lint | `bun run lint` | Pass |
| Types | `bun run check` | Pass, 0 errors, 0 warnings |
| Unit tests | `bun run test` | 17 of 17 |
| Text, sources and geometry agree | `bun run validate` | 3 exhibits valid |
| Production build | `bun run build` | 7 pages |
| Browser journeys, local build | `bun run e2e` | 35 of 35 |
| Browser journeys, production | `SITE=<url> bun run e2e` | 35 of 35 |
| All of the above except production, on GitHub Actions | [run 51729528751](https://github.com/Polqt/unfold/actions/runs/51729528751) | Pass |

The journeys cover:

- selecting every part of every exhibit
- taking apart and reassembling, including when interrupted
- mode changes in any order, and isolating a part
- the construction sequence
- keyboard-only use and reduced motion
- no JavaScript, no WebGL, and a graphics context that is lost and returned
- layout at eight sizes from 320 to 1920 pixels wide, including a phone held sideways
- automated accessibility rules (axe) on every page
- every internal link

Firefox and WebKit run the two main journeys.
Chromium runs all of them.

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

## Performance

Measured on production with `bun run measure <url>` in headless Chromium on one Windows desktop with a GPU, one run each.
The phone rows are the same computer with a 390 by 844 screen at 3x and the CPU slowed 4 times.
They are not measurements from a phone.

| Exhibit | Screen | Average fps | p95 frame | Largest paint | Model ready | Transfer |
| --- | --- | --- | --- | --- | --- | --- |
| Pen | 1440 by 900 | 60 | 16.7 ms | 468 ms | 1.6 s | 296 kB |
| Motor | 1440 by 900 | 60 | 16.7 ms | 508 ms | 1.2 s | 307 kB |
| House | 1440 by 900 | 60 | 16.8 ms | 492 ms | 1.1 s | 369 kB |
| Pen | phone, slowed | 53 | 33.4 ms | 1184 ms | 2.4 s | 296 kB |
| Motor | phone, slowed | 54 | 33.3 ms | 772 ms | 2.1 s | 308 kB |
| House | phone, slowed | 53 | 33.4 ms | 824 ms | 2.1 s | 369 kB |

None of the three holds a steady 60 fps when slowed.
Runs vary: across four runs the slowed pen gave 53 to 60 fps, the motor 49 to 60 and the house 43 to 56.
No frames were drawn while a model was at rest.

## Known limits

- Nothing was tested on a real phone, or by a screen reader user. Automated rules find only some accessibility problems.
- The text was drafted with AI from the listed sources. No specialist has reviewed it.
- Many of the sources are Wikipedia articles.
- The models are simplified, and each exhibit says how.
- Mobbin was viewed with a free account, which shows only part of its library. Awwwards was not visited.
- The site sends a `frame-ancestors` policy but not a full content security policy.
