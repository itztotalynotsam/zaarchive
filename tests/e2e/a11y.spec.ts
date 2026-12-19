import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { archivePath, WIKI_API_PATTERN, wikiSearchPayload, watchPageIssues } from './helpers';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function analyze(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 4).map((node) => ({
      target: node.target.join(' '),
      summary: node.failureSummary,
    })),
  }));
  expect(violations, `Accessibility violations on ${label}`).toEqual([]);
}

const STATIC_ROUTES = [
  ['homepage', '/'],
  ['articles directory', '/articles/'],
  ['article with code and table', '/articles/zaarchive-itself/'],
  ['article with infobox image', '/articles/orange-slovakia/'],
  ['categories index', '/categories/'],
  ['nested category', '/categories/telecommunications/mobile-networks/'],
  ['lore index', '/lore/'],
  ['lore universe', '/lore/the-halcyon-reach/'],
  ['lore record', '/lore/the-halcyon-reach/mara-venn/'],
  ['contribute', '/contribute/'],
  ['404 page', '/404.html'],
] as const;

test.describe('Accessibility (axe-core, WCAG 2.x A/AA)', () => {
  for (const [label, route] of STATIC_ROUTES) {
    test(`${label} has no automated violations`, async ({ page }) => {
      await page.goto(archivePath(route), { waitUntil: 'load' });
      await page.waitForTimeout(200);
      await analyze(page, label);
    });
  }

  test('search page states have no automated violations', async ({ page }) => {
    const issues = watchPageIssues(page);
    await page.route(WIKI_API_PATTERN, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify(
          wikiSearchPayload([
            { title: 'Mocked result', snippet: '<span class="searchmatch">Mocked</span> snippet text.' },
          ]),
        ),
      }),
    );

    // Idle.
    await page.goto(archivePath('/search/'), { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await analyze(page, 'search idle');

    // Local results.
    await page.goto(archivePath('/search/?q=orange'), { waitUntil: 'load' });
    await expect(page.locator('[data-local-results] .search-result').first()).toBeVisible();
    await page.waitForTimeout(150);
    await analyze(page, 'search local results');

    // Zero local matches with Wikipedia fallback results.
    await page.goto(archivePath('/search/?q=zzzxq%20fallback'), { waitUntil: 'load' });
    await expect(page.locator('[data-wiki-results] .wiki-result').first()).toBeVisible();
    await page.waitForTimeout(150);
    await analyze(page, 'search Wikipedia fallback results');
    expect(issues).toEqual([]);
  });

  test('search page error state has no automated violations', async ({ page }) => {
    await page.route(WIKI_API_PATTERN, (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json; charset=utf-8',
        headers: { 'access-control-allow-origin': '*' },
        body: '{"error":{"code":"unavailable","info":"Mocked"}}',
      }),
    );
    await page.goto(archivePath('/search/?q=zzzxq%20error'), { waitUntil: 'load' });
    await expect(page.locator('[data-wiki-error]')).toBeVisible();
    await page.waitForTimeout(150);
    await analyze(page, 'search Wikipedia error state');
  });

  test('mobile navigation and mobile article have no automated violations', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(archivePath('/'), { waitUntil: 'load' });
    await page.locator('[data-menu-toggle]').click();
    await expect(page.locator('#site-nav')).toHaveClass(/is-open/);
    await analyze(page, 'homepage with mobile menu open');

    await page.goto(archivePath('/articles/orange-slovakia/'), { waitUntil: 'load' });
    await page.locator('.toc-mobile summary').click();
    await analyze(page, 'mobile article with TOC open');
  });
});
