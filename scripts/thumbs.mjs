// Renders the two still images of every exhibit from the live model, each also at half size for tiles.
// Usage: bun dev (in another terminal), then: bun thumbs [slug...]
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SITE = process.env.SITE ?? 'http://localhost:4321';
const only = process.argv.slice(2);
const folders = readdirSync('src/exhibits', { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
// Light models are data, not folders, so their slugs are read out of the files.
const light = readdirSync('src/things').flatMap((file) =>
  [...readFileSync(`src/things/${file}`, 'utf8').matchAll(/^ {4}slug: '([a-z0-9-]+)'/gm)].map((m) => m[1]),
);
const all = [...folders, ...light];
const unknown = only.filter((slug) => !all.includes(slug));
if (unknown.length) throw new Error(`No object named "${unknown.join('", "')}".`);
const slugs = only.length ? only : all;

mkdirSync('public/thumbs/small', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const queue = [...slugs];
async function work() {
  const page = await browser.newPage({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 1 });
  while (queue.length) {
    const slug = queue.shift();
    await page.goto(`${SITE}/objects/${slug}?view=unfold`);
    await page.waitForFunction(() => document.querySelector('canvas')?.stage, null, { timeout: 20_000 });
    await page.addStyleTag({
      content:
        'canvas { position: fixed !important; inset: 0; width: 960px !important; height: 720px !important }',
    });
    for (const [suffix, explode] of [
      ['', 0],
      ['-open', 1],
    ]) {
      const images = await page.evaluate(async (explode) => {
        const canvas = document.querySelector('canvas');
        const { stage } = canvas;
        stage.insets = { top: 56, right: 56, bottom: 56, left: 56 };
        stage.resize();
        stage.poseForStill(explode);
        while (!stage.idle) await new Promise(requestAnimationFrame);
        // Read in the same task as the draw: the buffer is cleared afterwards.
        stage.renderer.render(stage.scene, stage.camera);
        const small = document.createElement('canvas');
        small.width = canvas.width / 2;
        small.height = canvas.height / 2;
        const pen = small.getContext('2d');
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(canvas, 0, 0, small.width, small.height);
        return [canvas, small].map((c) => c.toDataURL('image/webp', 0.88));
      }, explode);
      for (const [i, folder] of ['public/thumbs', 'public/thumbs/small'].entries())
        writeFileSync(`${folder}/${slug}${suffix}.webp`, Buffer.from(images[i].split(',')[1], 'base64'));
      console.log(slug + suffix);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, work));
await browser.close();
