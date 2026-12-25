import { defineConfig, devices } from '@playwright/test';

// SITE lets the same journeys run against another server, including production.
const port = 4517;
const site = process.env.SITE;
const chromium = {
  ...devices['Desktop Chrome'],
  // CI has no GPU: software rendering there, the real one here.
  launchOptions: {
    args: process.env.CI
      ? ['--enable-unsafe-swiftshader']
      : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
  },
};

const firefox = {
  ...devices['Desktop Firefox'],
  // Without a GPU, Firefox draws WebGL only when told to, and only on a display: CI provides a virtual one.
  headless: !process.env.CI,
  launchOptions: { firefoxUserPrefs: process.env.CI ? { 'webgl.force-enabled': true } : {} },
};

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  forbidOnly: !!process.env.CI,
  timeout: process.env.CI ? 90_000 : 30_000,
  expect: { timeout: process.env.CI ? 30_000 : 8_000 },
  use: { baseURL: site ?? `http://localhost:${port}`, trace: 'retain-on-failure' },
  // Expects a build: run `bun run build` first.
  webServer: site
    ? undefined
    : { command: `bunx astro preview --port ${port}`, port, reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: chromium },
    { name: 'firefox', use: firefox, grep: /@smoke/ },
    { name: 'webkit', use: devices['Desktop Safari'], grep: /@smoke/ },
  ],
});
