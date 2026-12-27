import { expect, test } from '@playwright/test';

test.describe('home first paint', () => {
  test('the bold mono font loads after the largest contentful paint, then the prompt turns bold', async ({ page }) => {
    await page.goto('/');
    const dir = page.locator('.term-seg-dir').first();
    await expect(dir).toHaveCSS('font-weight', '700');
    const [lcp, bold] = await page.evaluate(
      () =>
        new Promise<[number, number]>((resolve) => {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lcp = entries[entries.length - 1]!.startTime;
            const font = performance.getEntriesByType('resource').find((r) => r.name.endsWith('/fonts/atkynsonmono-nf-700.woff2'));
            resolve([lcp, font?.startTime ?? -1]);
          }).observe({ type: 'largest-contentful-paint', buffered: true });
        }),
    );
    expect(bold).toBeGreaterThan(lcp);
  });
});
