import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../..', import.meta.url));
// Runs against the built site (`npm run build` first) served by `astro preview`.
// Set E2E_BASE_URL to test another server, e.g. a deployed preview.
const external = process.env.E2E_BASE_URL;
const port = 4400;

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '.out/results',
  reporter: 'list',
  use: { baseURL: external ?? `http://localhost:${port}` },
  webServer: external
    ? undefined
    : {
        command: `npx astro preview --port ${port} --ignore-lock`,
        cwd: repo,
        url: `http://localhost:${port}/`,
        reuseExistingServer: !process.env.CI,
      },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'phone',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
    },
  ],
});
