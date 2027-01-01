import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { devices, expect, type Page, test } from '@playwright/test';
import { order } from '../src/daily/order';
import type { Stage } from '../src/engine/stage';
import { things } from '../src/things';

declare global {
  interface HTMLCanvasElement {
    stage: Stage;
  }
  interface Window {
    waits: string[];
  }
}

const EXHIBITS = readdirSync('src/exhibits', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const LIGHT = things.map((t) => t.slug);
const PAGES = [
  '/',
  '/collections',
  '/daily',
  '/about',
  '/404',
  ...[...EXHIBITS, 'saturn-v', 'bicycle-wheel', 'trumpet', 'metronome'].map((s) => `/objects/${s}`),
];

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

/** Waits for the model to be up and at rest. */
async function rest(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.querySelector('canvas')?.stage?.idle ?? false), {
      timeout: 25_000,
    })
    .toBe(true);
}
/** Opens an object at rest: without `view`, one that can move starts by itself. */
async function open(page: Page, slug: string) {
  await page.goto(`/objects/${slug}?view=unfold`);
  await rest(page);
}
/** Waits for the model wherever a link led, and pauses it if it is moving. */
async function calm(page: Page) {
  await page.waitForFunction(() => document.querySelector('canvas')?.stage);
  const pause = button(page, 'Pause');
  if (await pause.isVisible()) await pause.click();
  await rest(page);
}
const exploded = (page: Page) => page.evaluate(() => document.querySelector('canvas')?.stage?.exploded);
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('explore, choose a part, read about it, go back @smoke', async ({ page }) => {
  await page.goto('/');
  await page.locator('.exhibit').scrollIntoViewIfNeeded();
  await rest(page);
  await page.getByRole('link', { name: 'Brushed DC motor' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brushed DC motor');
  await calm(page);
  await page.locator('[aria-labelledby=parts] [data-part=commutator]').click();
  await expect(page).toHaveURL(/#commutator$/);
  const article = page.locator('#commutator');
  await expect(article).toBeVisible();
  await expect(article.getByRole('heading', { level: 2 })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(article).toBeHidden();
  await expect(page.locator('[aria-labelledby=parts] [data-part=commutator]')).toBeFocused();
});

for (const slug of EXHIBITS) {
  test(`${slug}: every part can be selected and stays in view`, async ({ page }) => {
    test.slow(); // The camera travels to every part in turn.
    await open(page, slug);
    const ids = await page
      .locator('[aria-labelledby=parts] [data-part]')
      .evaluateAll((a) => a.map((x) => x.getAttribute('data-part')!));
    for (const id of ids) {
      await page.evaluate((id) => (location.hash = id), id);
      await expect(page.locator(`#${id}`)).toBeVisible();
      await rest(page);
      const spot = await page.evaluate((id) => {
        const canvas = document.querySelector('canvas')!;
        const [l] = canvas.stage.labels([id]);
        return l && { x: l.x / canvas.clientWidth, y: l.y / canvas.clientHeight };
      }, id);
      // Assemblies have no label of their own when none of their geometry is theirs.
      if (!spot) continue;
      expect(spot.x, id).toBeGreaterThan(0);
      expect(spot.x, id).toBeLessThan(1);
      expect(spot.y, id).toBeGreaterThan(0);
      expect(spot.y, id).toBeLessThan(1);
    }
  });
}

test('taking apart is reversible, even when interrupted @smoke', async ({ page }) => {
  await open(page, 'timber-frame-house');
  const poses = () =>
    page.evaluate(() => {
      const out: number[] = [];
      document.querySelector('canvas')!.stage.scene.traverse((o) => out.push(...o.position.toArray()));
      return out;
    });
  const before = await poses();
  await button(page, 'Take apart').click();
  await rest(page);
  expect(await exploded(page)).toBe(1);
  expect(await poses()).not.toEqual(before);
  // Change of mind, four times in quick succession.
  for (const name of ['Put together', 'Take apart', 'Put together', 'Take apart', 'Put together']) {
    await button(page, name).click();
    await page.waitForTimeout(120);
  }
  await rest(page);
  expect(await exploded(page)).toBe(0);
  const after = await poses();
  expect(Math.max(...after.map((v, i) => Math.abs(v - before[i])))).toBeLessThan(1e-3);
});

/** How many pixels any point of the object is outside the canvas, at worst, until it rests. */
const overflow = (page: Page, explode: number) =>
  page.evaluate(async (explode) => {
    const canvas = document.querySelector('canvas')!;
    const stage = canvas.stage as unknown as {
      parts: Map<string, { meshes: { mesh: import('three').Mesh }[] }>;
      camera: import('three').Camera;
      idle: boolean;
      setExplode(to: number): void;
    };
    stage.setExplode(explode);
    let worst = -Infinity;
    do {
      await new Promise(requestAnimationFrame);
      for (const { meshes } of stage.parts.values())
        for (const { mesh } of meshes) {
          const at = mesh.geometry.attributes.position;
          const v = mesh.position.clone();
          for (let i = 0; i < at.count; i += Math.ceil(at.count / 60)) {
            v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).project(stage.camera);
            const x = ((Math.abs(v.x) - 1) / 2) * canvas.clientWidth;
            const y = ((Math.abs(v.y) - 1) / 2) * canvas.clientHeight;
            worst = Math.max(worst, x, y);
          }
        }
    } while (!stage.idle);
    return worst;
  }, explode);

// Its blade travels furthest and first, so it flew out when the camera was slower than the parts.
test('the parts stay in view while they come apart', async ({ page }) => {
  await open(page, 'katana');
  await overflow(page, 0);
  expect(await overflow(page, 1)).toBeLessThanOrEqual(0);
});

// The view is off centre here, and nearer parts slide further: these ended up behind the title and the buttons.
for (const [slug, width, height] of [
  ['smartphone', 844, 390],
  ['double-glazing', 844, 390],
  ['roller-chain', 667, 375],
  ['telescope', 667, 375],
] as const)
  test(`${slug}: clear of the title and controls on a phone held sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, slug);
    await button(page, 'Take apart').click();
    await rest(page);
    const covered = await page.evaluate(() => {
      const canvas = document.querySelector('canvas')!;
      const stage = canvas.stage as unknown as {
        parts: Map<string, { meshes: { mesh: import('three').Mesh }[] }>;
        camera: import('three').Camera;
      };
      const at = canvas.getBoundingClientRect();
      const over = ['plate', 'tools', 'dock', 'fold'].map((name) => ({
        name,
        box: document.querySelector(`.exhibit .${name}`)!.getBoundingClientRect(),
      }));
      const hit = new Set<string>();
      for (const { meshes } of stage.parts.values())
        for (const { mesh } of meshes) {
          const points = mesh.geometry.attributes.position;
          const v = mesh.position.clone();
          for (let i = 0; i < points.count; i++) {
            v.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld).project(stage.camera);
            const x = at.left + ((v.x + 1) / 2) * at.width;
            const y = at.top + ((1 - v.y) / 2) * at.height;
            for (const { name, box } of over)
              if (x > box.left && x < box.right && y > box.top && y < box.bottom) hit.add(name);
          }
        }
      return [...hit];
    });
    expect(covered).toEqual([]);
  });

test('a picture stands in until the model is ready', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/_astro\/stage\..*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/objects/human-heart');
  const poster = page.locator('.poster');
  await expect(poster).toBeVisible();
  release();
  await calm(page);
  await expect(poster).toBeHidden();
});

test('modes switch cleanly in any order, and the model rests when it can', async ({ page }) => {
  await open(page, 'brushed-dc-motor');
  await button(page, 'Take apart').click();
  await button(page, 'Cutaway').click();
  await button(page, 'Motion').click();
  await expect(button(page, 'Motion')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.querySelector('canvas')!.stage.idle)).toBe(false);
  await button(page, 'Pause').click();
  await rest(page);
  await button(page, 'Play').click();
  await button(page, 'Unfold').click();
  await rest(page);
  expect(await exploded(page)).toBe(0);
});

test('an object that moves starts by itself, unless the link says otherwise @smoke', async ({ page }) => {
  const idle = () => page.evaluate(() => document.querySelector('canvas')!.stage.idle);
  await page.goto('/objects/human-heart');
  await expect(button(page, 'Pause')).toBeVisible();
  await expect(button(page, 'Motion')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => exploded(page)).toBe(0);
  expect(await idle()).toBe(false);
  // Nobody sees it at the foot of the page, so it does not run there.
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await rest(page);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(idle).toBe(false);
  // The address stays the short one until something else is on the stage.
  await expect(page).toHaveURL(/\/objects\/human-heart$/);
  await button(page, 'Unfold').click();
  await expect(page).toHaveURL(/human-heart\?view=unfold$/);
  for (const link of ['?view=unfold', '?apart=1', '#aorta']) {
    await page.goto('/about');
    await page.goto(`/objects/human-heart${link}`);
    await rest(page);
    await expect(button(page, 'Unfold'), link).toHaveAttribute('aria-pressed', 'true');
    expect(page.url(), link).toContain(`human-heart${link}`);
  }
});

test('a light model moves too, and rests when it is paused', async ({ page }) => {
  await page.goto('/objects/bicycle-wheel');
  await expect(button(page, 'Pause')).toBeVisible();
  await expect(button(page, 'Motion')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => document.querySelector('canvas')?.stage?.idle)).toBe(false);
  await calm(page);
  await button(page, 'Unfold').click();
  await button(page, 'Take apart').click();
  await expect.poll(() => exploded(page)).toBe(1);
});

test('an object can be put back together by hand, or with help @smoke', async ({ page }) => {
  await page.goto('/objects/metronome');
  await calm(page);
  await button(page, 'Puzzle').click();
  await rest(page);
  await expect(page).toHaveURL(/\?view=puzzle$/);
  const pieces = await page.evaluate(() => document.querySelector('canvas')!.stage.pieces.length);
  const tally = page.locator('.tally');
  await expect(tally).toContainText(`0 of ${pieces} in place`);

  /** Drags the first loose piece that can be reached a part of the way to its outline. */
  const drag = async (share: number) => {
    const way = await page.evaluate(() => {
      const canvas = document.querySelector('canvas')!;
      const stage = canvas.stage as any; // Where a piece is on the screen is its own affair.
      const { left, top } = canvas.getBoundingClientRect();
      const at = ({ x, y }: { x: number; y: number }) => ({ x: x + left, y: y + top });
      const piece = stage.pieces.find((p: any) => {
        const { x, y } = at(stage.onScreen(p, true));
        return !p.placed && stage.under(x, y)[0] === p.id;
      })!;
      return { from: at(stage.onScreen(piece, true)), to: at(stage.onScreen(piece, false)) };
    });
    const { from, to } = way;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + (to.x - from.x) * share, from.y + (to.y - from.y) * share, { steps: 8 });
    await page.waitForTimeout(150); // Held still, so that it is not thrown.
    await page.mouse.up();
    await rest(page);
  };
  await drag(0.3);
  await expect(tally).toContainText(`0 of ${pieces} in place`);
  await drag(1);
  await expect(tally).toContainText(`1 of ${pieces} in place`);

  for (let i = 1; i < pieces; i++) await button(page, 'Place one').click();
  await expect(tally).toHaveText('Back together.');
  await button(page, 'Play again').click();
  await expect(tally).toContainText(`0 of ${pieces} in place`);
  await button(page, 'Unfold').click();
  await rest(page);
  expect(await exploded(page)).toBe(0);
});

test('running an object never makes the graphics card wait', async ({ page }) => {
  // Building a shader on the click, or writing over a buffer that is still being drawn, holds the picture still.
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    const { linkProgram, bufferSubData } = gl;
    window.waits = [];
    gl.linkProgram = function (...args) {
      window.waits.push('shader');
      return linkProgram.apply(this, args);
    };
    gl.bufferSubData = function (this: WebGL2RenderingContext, ...args: any[]) {
      window.waits.push('buffer');
      return bufferSubData.apply(this, args as any);
    } as typeof bufferSubData;
  });
  for (const slug of ['human-heart', 'suspension-bridge']) {
    await open(page, slug);
    await page.evaluate(() => {
      window.waits = [];
    });
    await button(page, 'Motion').click();
    await expect
      .poll(() => page.evaluate(() => (document.querySelector('canvas')!.stage as any).running.value))
      .toBeGreaterThan(0.5);
    expect(await page.evaluate(() => [...new Set(window.waits)]), slug).toEqual([]);
  }
});

test('any object can be drawn flat from three sides, closed or laid out', async ({ page }) => {
  // Nearly parallel rays are what makes it a drawing.
  const lens = () => page.evaluate(() => document.querySelector('canvas')!.stage.camera.fov);
  await open(page, 'metronome');
  const solid = await lens();
  await button(page, 'Take apart').click();
  await button(page, '2D').click();
  for (const side of ['Front', 'Side', 'Top']) {
    await button(page, side).click();
    await rest(page);
    await expect(button(page, side)).toHaveAttribute('aria-pressed', 'true');
    expect(await lens()).toBeLessThan(solid / 10);
  }
  expect(await exploded(page)).toBe(1);
  await page.getByRole('slider').fill('0');
  await rest(page);
  expect(await lens()).toBeCloseTo(solid, 1);
  await button(page, 'Unfold').click();
  await rest(page);
  expect(await exploded(page)).toBe(1);
  expect(await lens()).toBeCloseTo(solid, 1);
});

// The address is how people show each other what they are looking at.
test('a link opens the same view: mode, position, side and part @smoke', async ({ page }) => {
  await page.goto('/objects/brushed-dc-motor?view=cutaway&at=0.4#commutator');
  await rest(page);
  await expect(button(page, 'Cutaway')).toHaveAttribute('aria-pressed', 'true');
  expect(Number(await page.getByRole('slider').inputValue())).toBeCloseTo(0.4, 2);
  await expect(page.locator('#commutator')).toBeVisible();

  await button(page, '2D').click();
  await button(page, 'Top').click();
  await expect(page).toHaveURL(/\?view=flat&at=1&side=top#commutator$/);
  await button(page, 'Unfold').click();
  await button(page, 'Take apart').click();
  await expect(page).toHaveURL(/\?apart=1#commutator$/);
  await page.reload();
  await rest(page);
  expect(await exploded(page)).toBe(1);
  await button(page, 'Put together').click();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/objects\/brushed-dc-motor\?view=unfold$/);
});

test('the share button copies the link to what is on the stage', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/objects/brushed-dc-motor?view=cutaway&at=0.4#commutator');
  await rest(page);
  await button(page, 'Share').click();
  await expect(page.getByText('Link copied')).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/\/objects\/brushed-dc-motor\?view=cutaway&at=0\.4#commutator$/);
});

test('when the link cannot be copied, the share button says where it is', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('', 'NotAllowedError'));
  });
  await page.goto('/objects/brushed-dc-motor?view=unfold');
  await rest(page);
  await button(page, 'Share').click();
  await expect(page.getByText('Copy it from the address bar')).toBeVisible();
});

test('on a phone the share button opens the phone’s own share sheet', async ({ browser }) => {
  const context = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await context.newPage();
  await page.addInitScript(() => {
    navigator.share = async (data) => {
      document.title = JSON.stringify(data);
    };
  });
  await page.goto('/objects/brushed-dc-motor?view=unfold');
  await rest(page);
  await button(page, 'Share').tap();
  await expect(page).toHaveTitle(
    /"title":"Brushed DC motor: Unfold","url":"[^"]+\/objects\/brushed-dc-motor\?view=unfold"/,
  );
  await context.close();
});

test('a link with nonsense in it still opens the object', async ({ page }) => {
  await page.goto('/objects/brushed-dc-motor?view=toString&apart=lots&at=-9&side=up&ref=chat#nothing');
  // As without the nonsense: it runs.
  await expect(button(page, 'Motion')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => exploded(page)).toBe(0);
  await button(page, 'Unfold').click();
  // What is not ours stays in the address.
  await button(page, 'Take apart').click();
  await expect(page).toHaveURL(/ref=chat&apart=1/);
});

test('the sitemap lists every page once, under the address the page gives itself', async ({
  page,
  request,
}) => {
  const reply = await request.get('/sitemap.xml');
  expect(reply.headers()['content-type']).toContain('xml');
  const listed = [...(await reply.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const paths = [
    '/',
    '/collections',
    '/daily',
    '/about',
    ...[...EXHIBITS, ...LIGHT].map((s) => `/objects/${s}`),
  ];
  expect(listed.map((url) => new URL(url).pathname).sort()).toEqual(paths.sort());
  for (const path of ['/', '/collections', '/objects/taco']) {
    await page.goto(path);
    expect(listed).toContain(await page.locator('link[rel=canonical]').getAttribute('href'));
    await expect(page.locator('link[rel=sitemap]')).toHaveAttribute('href', '/sitemap.xml');
  }
});

test('the content policy allows the site and nothing else', async ({ page }) => {
  const refused: string[] = [];
  page.on('console', (m) => m.text().includes('Content Security Policy') && refused.push(m.text()));
  for (const path of [
    '/',
    '/collections?q=commutator',
    '/daily',
    '/about',
    '/404',
    '/objects/human-heart',
    '/objects/taco',
  ]) {
    await page.goto(path);
    if (path.startsWith('/objects')) await calm(page);
  }
  expect(refused).toEqual([]);
  // A script that somebody managed to put in the page does not run.
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.planted = true';
    document.body.append(script);
  });
  expect(await page.evaluate(() => 'planted' in window)).toBe(false);
  expect(refused).toHaveLength(1);
});

test('the house can be built step by step', async ({ page }) => {
  await open(page, 'timber-frame-house');
  await button(page, 'Build').click();
  const slider = page.getByRole('slider');
  const last = Number(await slider.getAttribute('max'));
  for (let i = 0; i < last; i++) await button(page, 'Next step').click();
  await expect(slider).toHaveValue(String(last));
  await button(page, 'Start again').click();
  await expect(slider).toHaveValue('0');
  await rest(page);
});

test('isolating hides the rest and gives it back', async ({ page }) => {
  await page.goto('/objects/ballpoint-pen#ball');
  await rest(page);
  await button(page, 'Isolate').click();
  await expect(button(page, 'Isolate')).toHaveAttribute('aria-pressed', 'true');
  await rest(page);
  await button(page, 'Isolate').click();
  await expect(button(page, 'Isolate')).toHaveAttribute('aria-pressed', 'false');
});

// Grouped, so that the workers share them out.
for (let i = 0; i < LIGHT.length; i += 6) {
  const group = LIGHT.slice(i, i + 6);
  test(`light models open and close: ${group[0]} to ${group.at(-1)}`, async ({ page }) => {
    test.slow();
    // Small and without travel: this looks for models that break, not at how they move.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 480 });
    for (const slug of group) {
      await open(page, slug);
      expect(await page.locator('[aria-labelledby=parts] [data-part]').count(), slug).toBeGreaterThan(2);
      await button(page, 'Take apart').click();
      await expect.poll(() => exploded(page), slug).toBe(1);
      await button(page, 'Put together').click();
      await expect.poll(() => exploded(page), slug).toBe(0);
      for (const mode of ['Cutaway', '2D']) {
        await button(page, mode).click();
        await rest(page);
        await expect(button(page, mode), slug).toHaveAttribute('aria-pressed', 'true');
      }
      const seen = await page.evaluate(() => ({
        lens: document.querySelector('canvas')!.stage.camera.fov,
        wide: document.documentElement.scrollWidth - innerWidth,
      }));
      expect(seen.lens, `${slug} is drawn flat`).toBeLessThan(5);
      expect(seen.wide, `${slug} fits the width`).toBeLessThanOrEqual(0);
    }
  });
}

test('things on the bench can be dragged, thrown and nudged, and still open', async ({ page }) => {
  await page.goto('/');
  const mat = page.locator('.mat');
  await mat.scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    document.querySelector('.mat')!.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  const thing = mat.getByRole('link').first();
  const place = () => thing.evaluate((e) => [e.getBoundingClientRect().x, e.getBoundingClientRect().y]);
  // It is tossed onto the mat first.
  await mat.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished)));
  const [x, y] = await place();
  const box = (await thing.boundingBox())!;
  const [px, py] = [box.x + box.width / 2, box.y + box.height / 2];

  await page.mouse.move(px, py);
  await page.mouse.down();
  await page.mouse.move(px + 10, py + 10);
  await page.mouse.move(px + 110, py + 70, { steps: 8 });
  // Held, it is exactly where the pointer took it.
  const held = await place();
  expect(held[0] - x).toBeCloseTo(100, 0);
  expect(held[1] - y).toBeCloseTo(60, 0);
  // Its picture hangs back from where it was going, and straightens once the hand is still.
  const lean = () => thing.locator('img').evaluate((e) => Number.parseFloat(e.style.rotate));
  await expect.poll(lean, { intervals: [20] }).toBeLessThan(-1);
  await expect.poll(lean).toBe(0);
  // A pause before letting go is not a throw, and letting go is not a click.
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect.poll(place).toEqual(held);
  expect(new URL(page.url()).pathname).toBe('/');

  // Thrown at the wall, it stays on the mat.
  await page.mouse.move(px + 100, py + 60);
  await page.mouse.down();
  await page.mouse.move(px + 50, py + 60);
  await page.mouse.move(px - 700, py + 60, { steps: 4 });
  await page.mouse.up();
  await expect
    .poll(async () => (await place())[0] - (await mat.boundingBox())!.x, { intervals: [600, 200] })
    .toBeCloseTo(0, 0);

  await thing.focus();
  const [from] = await place();
  await page.keyboard.press('ArrowRight');
  expect((await place())[0] - from).toBeCloseTo(16, 0);
  const href = (await thing.getAttribute('href'))!;
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await calm(page);
});

test('another box holds other things', async ({ page }) => {
  await page.goto('/');
  const inside = () =>
    page.locator('.hero[data-boxes] a').evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).pathname));
  const before = await inside();
  expect(before.length).toBe(8);
  await button(page, 'Pack another box').click();
  await expect.poll(async () => (await inside()).some((h) => before.includes(h))).toBe(false);
  expect((await inside()).length).toBe(8);
});

test('things in the box come apart by themselves, and again when it is poked', async ({ page }) => {
  await page.goto('/');
  const parted = () =>
    page
      .locator('.hero[data-boxes] .open')
      .evaluateAll((all) => all.filter((e) => getComputedStyle(e).opacity !== '0').length);
  await expect.poll(parted, { intervals: [50] }).toBeGreaterThan(0);
  await expect.poll(parted).toBe(0);
  const box = (await page.locator('.hero .card').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.8);
  await expect.poll(parted, { intervals: [50] }).toBeGreaterThan(0);
  await expect.poll(parted).toBe(0);
  // They come apart in place: it is still the home page.
  expect(new URL(page.url()).pathname).toBe('/');
});

test('the home page moves once as it is read, and ends up right', async ({ page }) => {
  await page.goto('/');
  const total = page.locator('.total dd');
  const sum = await total.textContent();
  // The exhibit waits in one piece until it can be seen.
  const stage = page.locator('.hero canvas');
  await stage.evaluate((e) =>
    scrollTo({ top: e.getBoundingClientRect().top - innerHeight * 1.3, behavior: 'instant' }),
  );
  await rest(page);
  expect(await exploded(page)).toBe(0);
  await stage.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(() => exploded(page)).toBeCloseTo(0.62, 2);
  // Near the top of the window, the receipt has come all the way out of its slot.
  const first = await total.evaluate(
    (e) =>
      new Promise<string | null>((done) => {
        new MutationObserver(() => done(e.textContent)).observe(e, { childList: true });
        e.scrollIntoView({ block: 'start', behavior: 'instant' });
      }),
  );
  expect(first).toBe('0');
  await expect(total).toHaveText(sum!);
  // Only then does the stamp come down.
  await expect(page.locator('.stamp')).toHaveCSS('opacity', '1');
});

test('the headline comes apart under a mouse, and still reads as one word', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'The world, disassembled' })).toBeVisible();
  const letter = page.locator('h1 .broken i').first();
  await expect(letter).toHaveCSS('transform', 'none');
  await page.locator('h1 .broken').hover();
  await expect(letter).not.toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(letter).toHaveCSS('transform', 'none');
});

test('works from the keyboard alone', async ({ page }) => {
  await open(page, 'brushed-dc-motor');
  const camera = () => page.evaluate(() => document.querySelector('canvas')!.stage.camera.position.toArray());
  const before = await camera();
  await page.locator('canvas').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('+');
  await rest(page);
  expect(await camera()).not.toEqual(before);
  await page.keyboard.press('0');
  await rest(page);
  const back = await camera();
  expect(Math.max(...back.map((v, i) => Math.abs(v - before[i])))).toBeLessThan(1e-6);

  await page.getByRole('slider').focus();
  await page.keyboard.press('End');
  await rest(page);
  expect(await exploded(page)).toBe(1);
  await page.locator('[aria-labelledby=parts] [data-part=rotor]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#rotor')).toBeVisible();
});

test('reduced motion: nothing flies, everything still works', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // One that would start by itself does not.
  await page.goto('/objects/human-heart');
  await rest(page);
  await expect(button(page, 'Unfold')).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/human-heart$/);
  await page.goto('/objects/brushed-dc-motor');
  await rest(page);
  await button(page, 'Take apart').click();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await exploded(page)).toBe(1);
  await button(page, 'Motion').click();
  await expect(button(page, 'Play')).toBeVisible();
});

test('without WebGL the picture and every word remain', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      return type.startsWith('webgl') ? null : (real as any).call(this, type, ...rest);
    } as typeof real;
  });
  await page.goto('/objects/ballpoint-pen');
  await expect(page.locator('.exhibit')).toHaveAttribute('data-status', 'failed');
  await expect(page.locator('.poster')).toBeVisible();
  await expect(page.locator('.failed')).toContainText('WebGL');
  await page.locator('[aria-labelledby=parts] [data-part=ball]').click();
  await expect(page.locator('#ball')).toBeVisible();
});

test('a lost graphics context comes back, or the page says so', async ({ page }) => {
  await open(page, 'brushed-dc-motor');
  await page.locator('[aria-labelledby=parts] [data-part=commutator]').click();
  await rest(page);
  /** How far the picture is from the first one: mean difference per channel, 0 to 255. */
  const shot = async () => (await page.locator('canvas').screenshot()).toString('base64');
  const difference = (a: string, b: string) =>
    page.evaluate(
      async (pictures) => {
        const [p, q] = await Promise.all(
          pictures.map(async (data) => {
            const image = new Image();
            image.src = `data:image/png;base64,${data}`;
            await image.decode();
            const copy = document.createElement('canvas');
            copy.width = image.width;
            copy.height = image.height;
            const context = copy.getContext('2d')!;
            context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, copy.width, copy.height).data;
          }),
        );
        if (p.length !== q.length) return 255;
        return p.reduce((sum, v, i) => sum + Math.abs(v - q[i]), 0) / p.length;
      },
      [a, b],
    );
  const before = await shot();
  await page.evaluate(() => {
    const canvas = document.querySelector('canvas')!;
    const loss = canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!;
    Object.assign(window, { loss });
    loss.loseContext();
  });
  await expect(page.locator('.failed')).toContainText('reload the page');
  await expect(page.locator('.poster')).toBeVisible();
  await page.evaluate(() => (window as any).loss.restoreContext());
  await expect(page.locator('.exhibit')).toHaveAttribute('data-status', 'ready');
  await rest(page);
  // Same light, same shadows, same part still chosen.
  expect(await difference(before, await shot())).toBeLessThan(0.2);
  await expect(page.locator('#commutator')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all the text is in the page', async ({ page }) => {
    for (const slug of EXHIBITS) {
      await page.goto(`/objects/${slug}`);
      await expect(page.locator('.poster')).toBeVisible();
      const ids = await page
        .locator('[aria-labelledby=parts] [data-part]')
        .evaluateAll((a) => a.map((x) => x.getAttribute('data-part')));
      expect(ids.length).toBeGreaterThan(5);
      for (const id of ids) await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await page.goto('/collections');
    expect(await page.locator('main a[href^="/objects/"]').count()).toBeGreaterThanOrEqual(
      EXHIBITS.length + LIGHT.length,
    );
  });
});

test('search and filter the collection', async ({ page }) => {
  await page.goto('/collections');
  await page.getByRole('searchbox').fill('commutator');
  await expect(page).toHaveURL(/q=commutator/);
  await expect(page.getByRole('link', { name: /^Commutator/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Rafters/ })).toBeHidden();
  await page.getByRole('searchbox').fill('zzzz');
  await expect(page.locator('#none')).toBeVisible();
  await button(page, 'Show everything').click();
  await button(page, 'Architecture').click();
  await expect(page.getByRole('link', { name: /Rafters/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Commutator/ })).toBeHidden();
  await page.reload();
  await expect(button(page, 'Architecture')).toHaveAttribute('aria-pressed', 'true');
});

const SIZES = [
  [320, 640],
  [375, 667],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
for (const [width, height] of SIZES) {
  for (const path of PAGES) {
    test(`fits ${width} by ${height}: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(wide).toBeLessThanOrEqual(0);
      const small = await page
        .locator('button:visible, .exhibit input:visible, nav a:visible')
        .evaluateAll((els) =>
          els
            .filter((e) => !e.closest('[aria-hidden=true]'))
            .map((e) => ({
              name: e.getAttribute('aria-label') ?? e.textContent!.trim(),
              r: e.getBoundingClientRect(),
            }))
            .filter(({ r }) => r.width < 24 || r.height < 24)
            .map(({ name, r }) => `${name} ${Math.round(r.width)}x${Math.round(r.height)}`),
        );
      expect(small, 'targets under 24px').toEqual([]);
    });
  }
}

// One light object per background, because contrast depends on it.
const TINTED = [...new Map(things.map((t) => [t.tint, `/objects/${t.slug}`])).values()];
for (const path of new Set([...PAGES, ...TINTED, '/objects/brushed-dc-motor#commutator'])) {
  test(`no accessibility violations: ${path}`, async ({ page }) => {
    if (path === '/collections') test.slow(); // Every object is on it: 20 s on a quiet machine.
    await page.goto(path);
    if (path === '/') await page.locator('.exhibit').scrollIntoViewIfNeeded();
    if (path === '/' || path.startsWith('/objects')) await calm(page);
    if (path === '/daily') {
      // The card takes the color of the object once that is known.
      await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled();
      const moving = () =>
        page.locator('.card').evaluate((card) => card.getAnimations({ subtree: true }).length);
      await expect.poll(moving).toBe(0);
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}

test('every link inside the site leads somewhere', async ({ page, request }) => {
  // The links are in the HTML, so the models need not be built.
  await page.route(/\.js$/, (route) => route.abort());
  const seen = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((a) =>
        (a as HTMLAnchorElement[]).filter((x) => x.origin === location.origin).map((x) => x.href),
      ))
      seen.add(href);
  }
  const pages = new Map<string, string>();
  const paths = [...new Set([...seen].map((href) => new URL(href).pathname))];
  // Eight at a time: one by one, 258 pages over the internet outlast the test.
  for (let i = 0; i < paths.length; i += 8)
    await Promise.all(
      paths.slice(i, i + 8).map(async (path) => {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
        pages.set(path, await response.text());
      }),
    );
  for (const href of seen) {
    const url = new URL(href);
    if (url.hash) expect(pages.get(url.pathname), href).toContain(`id="${url.hash.slice(1)}"`);
  }
});

test('the name comes together at the end of the page', async ({ page }) => {
  await page.goto('/');
  const turned = () =>
    page
      .locator('footer .word i')
      .first()
      .evaluate((el) => Math.abs(Number.parseFloat(getComputedStyle(el).rotate) || 0));
  await expect.poll(turned).toBeGreaterThan(20);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect.poll(turned).toBe(0);
});

test('the letters turn to a mouse, and hold still for reduced motion', async ({ page }) => {
  const letter = page.locator('.hero .word i').first();
  const face = async () => {
    await page.goto('/');
    const box = (await page.locator('.hero .word').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  };
  await face();
  await expect.poll(() => letter.evaluate((el) => el.style.transform)).toContain('rotateY');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await face();
  expect(await letter.evaluate((el) => el.style.transform)).toBe('');
  // A thing under the pointer may still fade to its opened picture; nothing may move.
  expect(
    await page.evaluate(
      () =>
        document
          .querySelector('.hero')!
          .getAnimations({ subtree: true })
          .filter((a) => (a as CSSTransition).transitionProperty !== 'opacity').length,
    ),
  ).toBe(0);
});

test('scroll-driven styles survive the build', async ({ page }) => {
  await page.goto('/collections');
  const veil = () =>
    page
      .locator('header')
      .first()
      .evaluate((el) => getComputedStyle(el, '::before').opacity);
  await expect.poll(veil).toBe('0');
  await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
  await expect.poll(veil).toBe('1');
});

test.describe('the daily puzzle', () => {
  const day = (page: Page, date: string) => page.clock.setFixedTime(new Date(`${date}T12:00:00`));
  /** Every piece by the button, which is the way that counts as help. */
  const solve = async (page: Page) => {
    await expect(page.locator('.tally')).toContainText('0 of');
    await rest(page);
    const pieces = await page.evaluate(() => document.querySelector('canvas')!.stage.pieces.length);
    for (let i = 0; i < pieces; i++) await button(page, 'Place one').click();
  };

  test('is played, counted once and shared without its name', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await day(page, '2027-01-05');
    await page.goto('/daily');
    await expect(page.locator('.note').first()).toContainText('No. 5');
    const { title } = await (await page.request.get(`/puzzles/${order[4]}.json`)).json();
    await button(page, 'Start').click();
    await expect(page.locator('.tally')).toContainText('0 of');
    // Finding out what it is is the point.
    await expect(page.locator('body')).not.toContainText(title);

    await solve(page);
    const result = page.locator('.result');
    await expect(result).toContainText('With help');
    await expect(result).toContainText('Streak: 1 day.');
    await expect(result.getByRole('link')).toHaveText(title);

    await button(page, 'Share result').click();
    await expect(result.getByRole('status')).toHaveText('Result copied');
    const sent = await page.evaluate(() => navigator.clipboard.readText());
    expect(sent.replaceAll('\r', '')).toBe(
      `Unfold puzzle No. 5\nBack together, with help\nStreak: 1 day\n${new URL('/daily', page.url())}`,
    );

    await day(page, '2027-01-06');
    await page.reload();
    await expect(page.locator('.note').first()).toContainText('No. 6');
    await expect(page.locator('.note').first()).toContainText('Streak: 1 day');
    await button(page, 'Start').click();
    await solve(page);
    await expect(result).toContainText('Streak: 2 days.');
    await page.reload();
    await expect(result).toContainText('Streak: 2 days.');
    await button(page, 'Play again').click();
    await solve(page);
    await expect(result).toContainText('Streak: 2 days.');
  });

  test('shows the time when it was done without help @smoke', async ({ page }) => {
    await day(page, '2027-01-05');
    await page.addInitScript(() =>
      localStorage.setItem('unfold:daily', JSON.stringify({ day: 5, seconds: 83, streak: 4 })),
    );
    await page.goto('/daily');
    await expect(page.locator('.result')).toContainText('1:23');
    await expect(page.locator('.result')).toContainText('Streak: 4 days.');
  });

  test('can be fetched again after the connection failed', async ({ page }) => {
    await page.route('**/puzzles/*.json', (route) => route.abort());
    await page.goto('/daily');
    await expect(page.getByRole('alert')).toContainText('did not load');
    await page.unroute('**/puzzles/*.json');
    await button(page, 'Try again').click();
    await expect(button(page, 'Start')).toBeEnabled();
  });

  test('is on the home page, with its number', async ({ page }) => {
    await day(page, '2027-01-05');
    await page.goto('/');
    await expect(page.locator('.calendar b').first()).toHaveText('5');
    await page.getByRole('link', { name: "Play today's puzzle" }).click();
    await expect(page).toHaveURL(/\/daily$/);
  });
});
