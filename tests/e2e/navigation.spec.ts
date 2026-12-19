import { expect, test } from '@playwright/test';
import {
  archivePath,
  expectNoHorizontalOverflow,
  gotoArchive,
  watchPageIssues,
} from './helpers';

test.describe('Homepage and global navigation', () => {
  test('renders every homepage section and archive statistics', async ({ page }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/');

    await expect(page).toHaveTitle('ZAARCHIVE — Everything has a place in history.');
    await expect(page.locator('.hero-title, .ascii-logo').first()).toBeVisible();

    // Required sections.
    for (const id of [
      'popular-categories',
      'featured-articles',
      'fresh-records',
      'open-data',
    ]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: 'Recently updated documentation' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Archive statistics', exact: false }).or(page.locator('.hero-stats'))).toBeVisible();

    // Stats reflect the built archive.
    const stats = page.locator('.hero-stats .stat-tile');
    await expect(stats).toHaveCount(4);
    const articlesNumber = Number(await stats.nth(0).locator('.stat-number').innerText());
    expect(articlesNumber).toBeGreaterThanOrEqual(10);

    // Featured cards link to real articles under the base path.
    const featured = page.locator('.feature-card');
    expect(await featured.count()).toBeGreaterThanOrEqual(3);
    for (const href of await featured.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href') ?? ''),
    )) {
      expect(href.startsWith(`${archivePath('/articles/')}`)).toBe(true);
    }

    // Primary nav.
    const nav = page.getByRole('navigation', { name: 'Primary' });
    for (const [label, href] of [
      ['Articles', archivePath('/articles/')],
      ['Categories', archivePath('/categories/')],
      ['Lore', archivePath('/lore/')],
      ['Contribute', archivePath('/contribute/')],
    ]) {
      await expect(nav.locator(`a.nav-link[href="${href}"]`)).toContainText(label);
    }

    // The decorative aurora canvas is present but hidden from assistive tech.
    const aurora = page.locator('canvas[data-aurora]');
    await expect(aurora).toHaveAttribute('aria-hidden', 'true');
    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('quick search chips open the local search page with a query', async ({ page }) => {
    await gotoArchive(page, '/');
    const funnyChip = page.locator('.hero-quick a.chip', { hasText: 'funny' });
    await expect(funnyChip).toHaveAttribute('href', `${archivePath('/search/')}?q=tag%3A%22Funny%22`);
    await funnyChip.click();
    await expect(page).toHaveURL(/\/zaarchive\/search\/\?q=tag%3A%22Funny%22$/);
    await expect(page.locator('[data-search-input]')).toHaveValue('tag:"Funny"');
    await expect(page.locator('[data-local-section]')).toBeVisible();
    await expect(page.locator('.search-result').first()).toBeVisible();
  });

  test('header search submits to the search page', async ({ page }) => {
    await gotoArchive(page, '/articles/');
    const desktopSearch = page.locator('#site-search');
    await desktopSearch.fill('aurora');
    await desktopSearch.press('Enter');
    await expect(page).toHaveURL(/\/zaarchive\/search\/\?q=aurora$/);
    await expect(page.locator('[data-search-input]')).toHaveValue('aurora');
    await expect(page.locator('.search-result-title', { hasText: 'Aurora Borealis' })).toBeVisible();
  });

  test('mobile navigation menu toggles accessibly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/');

    const toggle = page.locator('[data-menu-toggle]');
    const nav = page.locator('#site-nav');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).not.toHaveClass(/is-open/);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toHaveClass(/is-open/);
    await expect(nav.locator('a.nav-link', { hasText: 'Articles' })).toBeVisible();

    // Escape closes the menu and returns focus to the toggle.
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();

    // Toggle again and follow a link.
    await toggle.click();
    await nav.locator('a.nav-link', { hasText: 'Categories' }).click();
    await expect(page).toHaveURL(new RegExp(`${archivePath('/categories/')}$`));
    await expect(page.locator('h1')).toContainText('Category directory');

    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('404 page renders inside the layout with helpful links', async ({ page }) => {
    const response = await page.goto(archivePath('/this-page-does-not-exist/'), {
      waitUntil: 'load',
    });
    expect(response?.status()).toBe(404);
    await expect(page.locator('.error-code')).toHaveText('404');
    await expect(page.locator('h1')).toHaveText('This shelf is empty');
    await expect(page.locator('.site-header')).toBeVisible();
    await expect(
      page.locator('main a.btn-primary[href="' + archivePath('/') + '"]'),
    ).toHaveText('Back to the archive');
    // The 404 page carries a working search form and is marked noindex.
    await expect(page.locator('.error-search form')).toHaveAttribute(
      'action',
      archivePath('/search/'),
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/zaarchive\/404\.html$/,
    );
  });

  test('contribute page explains the authoring workflow', async ({ page }) => {
    await gotoArchive(page, '/contribute/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Contribute');
    const body = await page.locator('main').innerText();
    expect(body).toContain('src/content/articles');
    expect(body).toContain('npm run build');
    expect(body).toContain('pull request');
  });
});

test.describe('Categories and article directory', () => {
  test('categories page renders the data-driven tree including nested shelves', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/categories/');

    await expect(page.locator('h1')).toContainText('Category directory');
    const blocks = page.locator('.directory-block');
    expect(await blocks.count()).toBeGreaterThanOrEqual(13);

    // Nested categories are declared in the tree and shown under their parent.
    const telecomBlock = page.locator('.directory-block', {
      has: page.locator('#cat-telecommunications'),
    });
    await expect(telecomBlock).toContainText('Mobile Networks');
    await telecomBlock.locator('#cat-telecommunications a').click();

    await expect(page).toHaveURL(new RegExp(`${archivePath('/categories/telecommunications/')}$`));
    await expect(page.locator('.page-title')).toContainText('Telecommunications');
    await expect(page.locator('.page-lede').first()).toContainText('Networks');

    // The parent page lists its subcategory as a navigable card.
    const mobile = page.locator(
      `a.child-card[href="${archivePath('/categories/telecommunications/mobile-networks/')}"]`,
    );
    await expect(mobile).toBeVisible();
    await expect(page.locator(`.breadcrumbs a[href="${archivePath('/categories/')}"]`)).toBeVisible();
    await mobile.click();

    await expect(page).toHaveURL(
      new RegExp(`${archivePath('/categories/telecommunications/mobile-networks/')}$`),
    );
    await expect(page.locator('h1')).toContainText('Mobile Networks');

    // Breadcrumbs climb back through the hierarchy.
    const crumbs = page.locator('.breadcrumbs a');
    await expect(crumbs.filter({ hasText: 'Telecommunications' })).toHaveAttribute(
      'href',
      archivePath('/categories/telecommunications/'),
    );
    expect(issues).toEqual([]);
  });

  test('random and lore-related shelves exist with real content', async ({ page }) => {
    await gotoArchive(page, '/categories/');
    for (const path of [
      '/categories/random/',
      '/categories/fictional-lore/',
      '/categories/internet-culture-lore/internet-folklore/',
      '/categories/science/atmospheric-science/',
    ]) {
      await gotoArchive(page, path);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('.record-card, .article-card, .card, .related-card').first()).toBeVisible();
    }
  });

  test('article directory lists entries and filters by keyword, category and type', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/articles/');

    const items = page.locator('[data-article-item]');
    const total = await items.count();
    expect(total).toBeGreaterThanOrEqual(10);
    const count = page.locator('[data-article-count]');
    await expect(count).toContainText(`Showing ${total} of ${total}`);

    // Cards are articles with a title link and interactive tag links (no nested anchors).
    const firstCard = page.locator('[data-article-card]').first();
    await expect(firstCard.locator('.record-link')).toBeVisible();
    expect(await firstCard.locator('a a').count()).toBe(0);

    // Keyword filter.
    await page.locator('[data-article-filter]').fill('duck');
    await expect(count).toContainText('Showing 1 of');
    await expect(page.locator('[data-article-card]:visible')).toHaveCount(1);
    await expect(page.locator('[data-article-card]:visible .record-title')).toContainText('Rubber Duck');

    // Category + type filter with no results shows the empty state.
    await page.locator('[data-article-filter]').fill('');
    await page.locator('[data-article-category]').selectOption('telecommunications');
    const telecomVisible = await page.locator('[data-article-card]:visible').count();
    expect(telecomVisible).toBeGreaterThan(0);
    expect(telecomVisible).toBeLessThan(total);

    await page.locator('[data-article-category]').selectOption('');
    await page.locator('[data-article-type]').selectOption('note');
    const notesVisible = await page.locator('[data-article-card]:visible').count();
    expect(notesVisible).toBeGreaterThan(0);
    await expect(page.locator('[data-article-card]:visible .record-meta').first()).toContainText(
      'Note',
    );

    // Clicking the stretched title link navigates to the article.
    const firstNote = page.locator('[data-article-card]:visible .record-link').first();
    const noteHref = await firstNote.getAttribute('href');
    await firstNote.click();
    await expect(page).toHaveURL(new RegExp(`${noteHref}$`));
    await expect(page.locator('.article-title')).toBeVisible();
    expect(issues).toEqual([]);
  });

  test('tag chips inside article cards run a tag search instead of opening the card', async ({
    page,
  }) => {
    await gotoArchive(page, '/articles/');
    const card = page.locator(`[data-article-card][data-category="random"]`).first();
    await expect(card).toBeVisible();
    const tag = card.locator('.record-tags a.tag').first();
    const tagQuery = await tag.getAttribute('href');
    await tag.click();
    await expect(page).toHaveURL(new RegExp(`${tagQuery!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.locator('.search-result').first()).toBeVisible();
  });
});
