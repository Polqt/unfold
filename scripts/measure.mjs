// Real numbers for docs/verification.md: `node scripts/measure.mjs [url] [slug...]`.
import { readdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const site = process.argv[2] ?? 'http://localhost:4517';
const gpu = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: gpu });

async function measure(slug, viewport, throttle) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: viewport.width < 600 ? 3 : 1,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  let bytes = 0;
  let requests = 0;
  cdp.on('Network.loadingFinished', (e) => {
    bytes += e.encodedDataLength;
    requests++;
  });
  if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  const start = Date.now();
  await page.goto(`${site}/objects/${slug}?view=unfold`);
  await page.waitForSelector('.exhibit[data-status=ready]');
  const ready = Date.now() - start;
  await page.waitForFunction(() => document.querySelector('canvas').stage.idle, null, {
    timeout: 20_000,
  });
  const lcp = await page.evaluate(
    () =>
      new Promise((done) => {
        new PerformanceObserver((l) => done(Math.round(l.getEntries().at(-1).startTime))).observe({
          type: 'largest-contentful-paint',
          buffered: true,
        });
      }),
  );
  // Frame gaps while the model comes apart, goes back and is turned.
  const frames = await page.evaluate(async () => {
    const { stage } = document.querySelector('canvas');
    const gaps = [];
    let last = performance.now();
    const end = last + 4000;
    stage.setExplode(1);
    setTimeout(() => stage.setExplode(0), 2000);
    await new Promise((done) => {
      const tick = (now) => {
        gaps.push(now - last);
        last = now;
        stage.orbit(2, 0);
        now < end ? requestAnimationFrame(tick) : done();
      };
      requestAnimationFrame(tick);
    });
    return gaps.slice(2).sort((a, b) => a - b);
  });
  await page.waitForFunction(() => document.querySelector('canvas').stage.idle);
  // Frames drawn in two seconds of nobody touching it.
  const idle = await page.evaluate(async () => {
    const { renderer } = document.querySelector('canvas').stage;
    const before = renderer.info.render.frame;
    await new Promise((r) => setTimeout(r, 2000));
    return { drawn: renderer.info.render.frame - before, calls: renderer.info.render.calls };
  });
  const at = (q) => frames[Math.floor(frames.length * q)].toFixed(1);
  await context.close();
  return {
    slug,
    size: `${viewport.width}x${viewport.height}`,
    cpu: `${throttle}x`,
    'transfer kB': Math.round(bytes / 1000),
    requests,
    'LCP ms': lcp,
    'ready ms': ready,
    'fps avg': Math.round((1000 * frames.length) / frames.reduce((a, b) => a + b)),
    'p50 ms': at(0.5),
    'p95 ms': at(0.95),
    'idle frames': idle.drawn,
  };
}

const exhibits = readdirSync('src/exhibits', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const rows = [];
for (const slug of process.argv.length > 3 ? process.argv.slice(3) : exhibits) {
  rows.push(await measure(slug, { width: 1440, height: 900 }, 1));
  rows.push(await measure(slug, { width: 390, height: 844 }, 4));
}
console.table(rows);
await browser.close();
