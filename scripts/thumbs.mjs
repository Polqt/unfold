// Renders the two still images of every exhibit from the live model.
// Usage: bun dev (in another terminal), then: bun thumbs [slug]
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SITE = process.env.SITE ?? 'http://localhost:4321';
const only = process.argv[2];
const slugs = readdirSync('src/exhibits', { withFileTypes: true })
  .filter((d) => d.isDirectory() && (!only || d.name === only))
  .map((d) => d.name);
if (!slugs.length) throw new Error(`No exhibit folder named "${only}" in src/exhibits.`);

mkdirSync('public/thumbs', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 1 });
for (const slug of slugs) {
  await page.goto(`${SITE}/objects/${slug}`);
  await page.waitForFunction(() => document.querySelector('canvas')?.stage, null, { timeout: 60_000 });
  await page.addStyleTag({
    content:
      'canvas { position: fixed !important; inset: 0; width: 960px !important; height: 720px !important }',
  });
  for (const [suffix, explode] of [
    ['', 0],
    ['-open', 1],
  ]) {
    const data = await page.evaluate(async (explode) => {
      const canvas = document.querySelector('canvas');
      const { stage } = canvas;
      stage.insets = { top: 56, right: 56, bottom: 56, left: 56 };
      stage.resize();
      stage.poseForStill(explode);
      while (!stage.idle) await new Promise(requestAnimationFrame);
      // Read in the same task as the draw: the buffer is cleared afterwards.
      stage.renderer.render(stage.scene, stage.camera);
      return canvas.toDataURL('image/webp', 0.88);
    }, explode);
    const file = `public/thumbs/${slug}${suffix}.webp`;
    writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
    console.log(file);
  }
}
await browser.close();
