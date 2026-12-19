import { expect, test } from '@playwright/test';
import {
  archivePath,
  expectNoHorizontalOverflow,
  gotoArchive,
  watchPageIssues,
} from './helpers';

const KEY_ROUTES = [
  '/',
  '/articles/',
  '/articles/orange-slovakia/',
  '/articles/zaarchive-itself/',
  '/articles/retrieval-augmented-generation/',
  '/categories/',
  '/categories/telecommunications/mobile-networks/',
  '/lore/',
  '/lore/the-halcyon-reach/',
  '/lore/the-halcyon-reach/mara-venn/',
  '/search/',
  '/search/?q=orange',
  '/contribute/',
  '/404.html',
];

test.describe('Responsive layout and motion preferences', () => {
  test('no key route overflows horizontally on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const issues = watchPageIssues(page);
    for (const route of KEY_ROUTES) {
      await page.goto(archivePath(route), { waitUntil: 'load' });
      await page.waitForTimeout(150);
      await expectNoHorizontalOverflow(page);
    }
    expect(issues).toEqual([]);
  });

  test('no key route overflows horizontally on a tablet in landscape', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    for (const route of KEY_ROUTES) {
      await page.goto(archivePath(route), { waitUntil: 'load' });
      await page.waitForTimeout(100);
      await expectNoHorizontalOverflow(page);
    }
  });

  test('hero and grids collapse to a single column on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoArchive(page, '/');
    const heroColumns = await page.locator('.hero-grid').evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        display: style.display,
        columns: style.gridTemplateColumns.split(' ').filter(Boolean).length,
      };
    });
    expect(heroColumns.display === 'grid' && heroColumns.columns > 1).toBe(false);

    // Homepage category cards collapse to a single column.
    const categoryColumns = await page.locator('.category-grid').evaluate((node) => {
      const style = getComputedStyle(node);
      return style.display === 'grid' ? style.gridTemplateColumns.split(' ').filter(Boolean).length : 1;
    });
    expect(categoryColumns).toBe(1);

    // The category directory likewise uses one column at phone widths.
    await gotoArchive(page, '/categories/');
    const directoryColumns = await page.locator('.directory-grid').evaluate((node) => {
      const style = getComputedStyle(node);
      return style.display === 'grid' ? style.gridTemplateColumns.split(' ').filter(Boolean).length : 1;
    });
    expect(directoryColumns).toBe(1);
  });

  test('aurora respects prefers-reduced-motion by drawing a single static frame', async ({ page }) => {
    // `reducedMotion: 'reduce'` is the project default.
    await page.addInitScript(() => {
      const original = window.requestAnimationFrame.bind(window);
      let calls = 0;
      (window as unknown as { __rafCalls: () => number }).__rafCalls = () => calls;
      window.requestAnimationFrame = (callback: FrameRequestCallback) => {
        calls += 1;
        return original(callback);
      };
    });
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/');
    const canvas = page.locator('canvas[data-aurora]');
    await expect(canvas).toHaveAttribute('data-aurora-ready', 'true');
    await page.waitForTimeout(350);

    // A frame was painted...
    const painted = await canvas.evaluate((node: HTMLCanvasElement) => {
      const ctx = node.getContext('2d');
      if (!ctx) return 0;
      const data = ctx.getImageData(0, 0, Math.min(node.width, 400), Math.min(node.height, 400)).data;
      let nonEmpty = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) nonEmpty += 1;
      return nonEmpty;
    });
    expect(painted).toBeGreaterThan(50);

    // ...but no animation loop was scheduled while reduced motion is requested.
    const rafCalls = await page.evaluate(
      () => (window as unknown as { __rafCalls: () => number }).__rafCalls(),
    );
    expect(rafCalls).toBe(0);
    expect(issues).toEqual([]);
  });

  test('aurora continuously animates when motion is allowed', async ({ browser }) => {
    const context = await browser.newContext({
      baseURL: test.info().project.use.baseURL,
      reducedMotion: 'no-preference',
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const original = window.requestAnimationFrame.bind(window);
      let calls = 0;
      (window as unknown as { __rafCalls: () => number }).__rafCalls = () => calls;
      window.requestAnimationFrame = (callback: FrameRequestCallback) => {
        calls += 1;
        return original(callback);
      };
    });
    await page.goto(archivePath('/'), { waitUntil: 'load' });
    await expect(page.locator('canvas[data-aurora]')).toHaveAttribute('data-aurora-ready', 'true');
    await expect
      .poll(
        () => page.evaluate(() => (window as unknown as { __rafCalls: () => number }).__rafCalls()),
        { timeout: 5_000 },
      )
      .toBeGreaterThan(2);
    await context.close();
  });

  test('skip link moves focus to main content', async ({ page }) => {
    await gotoArchive(page, '/articles/orange-slovakia/');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute('href', '#main-content');
    await expect(page.locator('#main-content')).toHaveCount(1);
  });
});
