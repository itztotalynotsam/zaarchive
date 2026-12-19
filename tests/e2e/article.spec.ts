import { expect, test } from '@playwright/test';
import {
  archivePath,
  expectNoHorizontalOverflow,
  gotoArchive,
  watchPageIssues,
} from './helpers';

test.describe('Article pages', () => {
  test('article renders infobox, TOC, table, code blocks, references, related and backlinks', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/articles/zaarchive-itself/');

    await expect(page.locator('.article-title')).toHaveText('ZAARCHIVE Itself');
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://itztotalynotsam.github.io/zaarchive/articles/zaarchive-itself/',
    );

    // Infobox (desktop rail).
    const infobox = page.locator('.article-rail .infobox');
    await expect(infobox).toBeVisible();
    await expect(infobox.locator('.infobox-title')).not.toBeEmpty();
    expect(await infobox.locator('.infobox-row').count()).toBeGreaterThan(0);

    // Table of contents links resolve to real headings in the body.
    const tocLinks = page.locator('.article-rail .toc a[href^="#"]');
    expect(await tocLinks.count()).toBeGreaterThan(3);
    for (const href of await tocLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href') ?? ''),
    )) {
      await expect(page.locator(href)).toHaveCount(1);
    }

    // Table is wrapped in a keyboard-focusable scroll region.
    const tableRegion = page.locator('.prose .table-scroll');
    await expect(tableRegion.first()).toHaveAttribute('tabindex', '0');
    await expect(tableRegion.first()).toHaveAttribute('role', 'region');
    await expect(tableRegion.first().locator('table')).toBeVisible();

    // Code blocks are enhanced with a language label and a copy button.
    const codeBlock = page.locator('.prose .code-block').first();
    await expect(codeBlock.locator('.code-toolbar')).toBeVisible();
    await expect(codeBlock.locator('.copy-button')).toHaveText('Copy');
    await expect(codeBlock.locator('.code-toolbar span').first()).not.toBeEmpty();

    // Internal links keep the base path and stay in the same tab. (The authored
    // Markdown is `/lore/`; the remark plugin adds the `/zaarchive` base.)
    const internal = page.locator('.prose a[href="/zaarchive/lore/"]');
    await expect(internal).toHaveCount(1);
    await expect(internal).toHaveText('lore system');
    await expect(internal).not.toHaveAttribute('target', '_blank');
    await expect(internal).toHaveClass(/internal-link/);

    // External links in the body open safely in a new tab.
    const external = page.locator('.prose a.external-link').first();
    await expect(external).toHaveAttribute('target', '_blank');
    await expect(external).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(external).toHaveAttribute('href', /^https:\/\//);

    // References section.
    await expect(page.locator('#references-title')).toHaveText('References');
    expect(await page.locator('.references li').count()).toBeGreaterThan(0);

    // Tags, related articles and backlinks.
    await expect(page.locator('.article-tags .tag').first()).toBeVisible();
    expect(await page.locator('.related-card').count()).toBeGreaterThan(0);
    await expect(page.locator('#backlinks-title')).toBeVisible();

    // JSON-LD is valid JSON and describes the article.
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const parsed = jsonLd.map((raw) => JSON.parse(raw));
    const articleLd = parsed.find((item) => item.headline === 'ZAARCHIVE Itself');
    expect(articleLd).toBeTruthy();
    expect(articleLd['@type']).toBe('Article');
    expect(articleLd.author.url).toBe('https://itztotalynotsam.github.io/zaarchive/');

    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('TOC links scroll to their headings and update the URL hash', async ({ page }) => {
    await gotoArchive(page, '/articles/orange-slovakia/');
    const link = page.locator('.article-rail .toc a[href="#company-at-a-glance"]');
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/#company-at-a-glance$/);
    const heading = page.locator('#company-at-a-glance');
    await expect(heading).toBeInViewport();
  });

  test('copy button copies highlighted code to the clipboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await gotoArchive(page, '/articles/zaarchive-itself/');
    const block = page.locator('.prose .code-block').first();
    const rawCode = await block.locator('pre code').evaluate((node) =>
      (node.textContent ?? '').replace(/\n$/, ''),
    );
    const button = block.locator('.copy-button');
    await button.click();
    await expect(button).toHaveText('Copied');
    await expect(button).toHaveClass(/is-copied/);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    // Windows clipboards normalize line endings to CRLF; compare normalized text.
    expect(clipboard.replace(/\r\n/g, '\n')).toBe(rawCode.replace(/\r\n/g, '\n'));
  });

  test('Orange Slovakia shows infobox image, references with external links, and backlinks', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/articles/orange-slovakia/');

    await expect(page.locator('.article-title')).toHaveText('Orange Slovakia');
    const infobox = page.locator('.article-rail .infobox');
    await expect(infobox).toBeVisible();
    const image = infobox.locator('img');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('alt', /.+/);
    expect(await image.getAttribute('src')).toMatch(/^\/zaarchive\/_astro\/.+\.webp$/);
    // Image really decodes in the browser.
    const decoded = await image.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
    expect(decoded).toBe(true);

    // References with external URLs open in a new tab.
    const referenceLinks = page.locator('.references a.reference-link');
    expect(await referenceLinks.count()).toBeGreaterThan(0);
    for (const link of await referenceLinks.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    // Incoming links from other records are listed.
    const backlinks = page.locator('.backlink-list a');
    expect(await backlinks.count()).toBeGreaterThan(0);
    const firstBacklink = backlinks.first();
    const href = await firstBacklink.getAttribute('href');
    expect(href).toMatch(/^\/zaarchive\/(articles|lore)\//);

    // 3GPP-style body table renders inside the scroll wrapper.
    await expect(page.locator('.prose table').first()).toBeVisible();

    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('raw Markdown twin is served with frontmatter and can be fetched directly', async ({
    page,
    request,
  }) => {
    await gotoArchive(page, '/articles/rubber-duck-debugging/');
    const rawLink = page.locator('.article-end a', { hasText: 'Raw Markdown' });
    await expect(rawLink).toHaveAttribute('href', archivePath('/articles/rubber-duck-debugging.md'));

    const response = await request.get(archivePath('/articles/rubber-duck-debugging.md'));
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/markdown');
    const body = await response.text();
    expect(body.startsWith('---\n')).toBe(true);
    expect(body).toContain('title: "Rubber Duck Debugging"');
    expect(body).toContain('## The method');

    // The raw file keeps authored links base-less; the HTML page gets the base prefix.
    expect(body).toContain('](/articles/');
    await rawLink.click();
    await expect(page).toHaveURL(new RegExp(`${archivePath('/articles/rubber-duck-debugging.md')}$`));
    const shown = await page.locator('body').innerText();
    expect(shown).toContain('title: "Rubber Duck Debugging"');
  });

  test('mobile article layout keeps content readable without page overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/articles/orange-slovakia/');

    // The rail collapses on narrow screens; the mobile TOC and infobox take over.
    await expect(page.locator('.article-rail')).toBeHidden();
    await expect(page.locator('.toc-mobile')).toBeVisible();
    await expect(page.locator('.infobox-mobile .infobox')).toBeVisible();
    await page.locator('.toc-mobile summary').click();
    const mobileTocLink = page.locator('.toc-mobile a[href="#network-evolution"]');
    await expect(mobileTocLink).toBeVisible();
    await mobileTocLink.click();
    await expect(page.locator('#network-evolution')).toBeInViewport();

    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });
});
