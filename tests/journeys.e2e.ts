import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import type { Stage } from '../src/engine/stage';

declare global {
  interface HTMLCanvasElement {
    stage: Stage;
  }
}

const EXHIBITS = readdirSync('src/exhibits', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const PAGES = ['/', '/collections', '/about', '/404', ...EXHIBITS.map((s) => `/objects/${s}`)];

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
async function open(page: Page, slug: string) {
  await page.goto(`/objects/${slug}`);
  await rest(page);
}
const exploded = (page: Page) => page.evaluate(() => document.querySelector('canvas')!.stage.exploded);
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('explore, choose a part, read about it, go back @smoke', async ({ page }) => {
  await page.goto('/');
  await rest(page);
  await page.getByRole('link', { name: 'Brushed DC motor' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brushed DC motor');
  await rest(page);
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
  expect(Math.max(...back.map((v, i) => Math.abs(v - before[i])))).toBeLessThan(0.01);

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
  await open(page, 'brushed-dc-motor');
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

for (const path of [...PAGES, '/objects/brushed-dc-motor#commutator']) {
  test(`no accessibility violations: ${path}`, async ({ page }) => {
    await page.goto(path);
    if (path === '/' || path.startsWith('/objects')) await rest(page);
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
  for (const href of seen) {
    const url = new URL(href);
    if (!pages.has(url.pathname)) {
      const response = await request.get(url.pathname);
      expect(response.status(), href).toBe(200);
      pages.set(url.pathname, await response.text());
    }
    if (url.hash) expect(pages.get(url.pathname), href).toContain(`id="${url.hash.slice(1)}"`);
  }
});
