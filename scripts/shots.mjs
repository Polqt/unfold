// Takes the pictures in docs/screenshots again: `bun run shots [url] [name...]`.
import { chromium } from '@playwright/test';

const [site = 'http://localhost:4321', ...only] = process.argv.slice(2);
// Every picture is an address, so anyone can open the same view.
const shots = {
  'd-explore': '',
  'd-collections': 'collections',
  'd-heart': 'objects/human-heart?view=motion&at=0.45',
  'd-turbofan': 'objects/turbofan-engine?apart=1',
  'd-bridge': 'objects/suspension-bridge',
  'd-cooler': 'objects/processor-cooler?apart=1',
  'd-drawer': 'objects/dovetail-drawer?apart=1',
  'd-house': 'objects/timber-frame-house',
  'd-motion': 'objects/turbofan-engine?view=motion&at=0.5',
  'd-motor': 'objects/brushed-dc-motor?apart=1#windings',
  'd-puzzle': 'objects/metronome?view=puzzle',
  'd-pen': 'objects/ballpoint-pen?view=flat&at=1&apart=1',
  'm-explore': '',
  'm-eye': 'objects/human-eye?apart=1',
  'm-pen': 'objects/ballpoint-pen',
  'm-commutator': 'objects/brushed-dc-motor?apart=1#commutator',
};

const browser = await chromium.launch({
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
});
for (const [name, address] of Object.entries(shots)) {
  if (only.length && !only.includes(name)) continue;
  const phone = name.startsWith('m-');
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: phone ? 2 : 1,
    hasTouch: phone,
    reducedMotion: 'reduce',
  });
  await page.goto(`${site}/${address}`, { waitUntil: 'networkidle' });
  if (address.startsWith('objects/')) {
    await page.waitForSelector('.exhibit[data-status=ready]');
    await page.waitForFunction(() => document.querySelector('canvas').stage.idle);
  }
  await page.waitForTimeout(400);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
  await page.close();
}
await browser.close();
