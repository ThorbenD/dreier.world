import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../..', import.meta.url));
// Set E2E_BASE_URL (e.g. http://localhost:4321 from `npm run preview`) to test the real site.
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
        command: `npx vite --config tests/e2e/vite.config.ts --port ${port} --strictPort`,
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
