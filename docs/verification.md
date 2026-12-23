# Verification

Checked on 2026-12-23 against https://unfold-world.pages.dev, deployment `51798e68`.

## Checks

| Check | Command | Result |
| --- | --- | --- |
| Lint | `bun run lint` | Pass |
| Types | `bun run check` | Pass, 0 errors, 0 warnings |
| Unit tests | `bun run test` | 16 of 16 |
| Text, sources and geometry agree | `bun run validate` | 3 exhibits valid |
| Production build | `bun run build` | 7 pages |
| Browser journeys, local build | `bun run e2e` | 35 of 35 |
| Browser journeys, production | `SITE=<url> bun run e2e` | 35 of 35 |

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

## A failure found on the way

The first run against production, then at another address, passed 33 of 34.
The browser lost its graphics context during one test, and the page then said that WebGL was turned off, which was wrong, and never recovered.
The same test passed 8 times out of 8 when repeated, so what made the browser drop the context is not known.
The page now restores the model when the browser returns the context.
If it does not return within three seconds, the page shows the still picture and suggests a reload.
A new test forces the loss and compares the picture before and after.
That test fails if the lighting is not rebuilt.

## Performance

Measured on production with `bun run measure <url>` in headless Chromium on one Windows desktop with a GPU, one run each.
The phone rows are the same computer with a 390 by 844 screen at 3x and the CPU slowed 4 times.
They are not measurements from a phone.

| Exhibit | Screen | Average fps | p95 frame | Largest paint | Model ready | Transfer |
| --- | --- | --- | --- | --- | --- | --- |
| Pen | 1440 by 900 | 60 | 16.7 ms | 480 ms | 1.4 s | 296 kB |
| Motor | 1440 by 900 | 60 | 16.7 ms | 392 ms | 1.0 s | 308 kB |
| House | 1440 by 900 | 60 | 16.7 ms | 640 ms | 1.2 s | 369 kB |
| Pen | phone, slowed | 57 | 33.3 ms | 632 ms | 2.0 s | 296 kB |
| Motor | phone, slowed | **49** | 33.4 ms | 680 ms | 3.3 s | 307 kB |
| House | phone, slowed | 56 | 33.3 ms | 672 ms | 2.4 s | 369 kB |

None of the three holds a steady 60 fps when slowed.
Runs vary: across three runs the slowed pen gave 57 to 60 fps, the motor 49 to 60 and the house 43 to 56.
No frames were drawn while a model was at rest.

## Known limits

- Nothing was tested on a real phone, or by a screen reader user. Automated rules find only some accessibility problems.
- The text was drafted with AI from the listed sources. No specialist has reviewed it.
- Many of the sources are Wikipedia articles.
- The models are simplified, and each exhibit says how.
- Mobbin was viewed with a free account, which shows only part of its library. Awwwards was not visited.
- The site sends a `frame-ancestors` policy but not a full content security policy.
