import { expect, test } from '@playwright/test';
import {
  archivePath,
  expectNoHorizontalOverflow,
  gotoArchive,
  watchPageIssues,
} from './helpers';

test.describe('Fictional lore namespace', () => {
  test('lore index explains the separation and links to every universe', async ({ page }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/lore/');

    await expect(page.locator('h1')).toContainText('Fictional');
    const text = await page.locator('main').innerText();
    expect(text).toContain('Fictional record');
    expect(text).toMatch(/separate|never|distinct/i);

    const universe = page.locator(`a[href="${archivePath('/lore/the-halcyon-reach/')}"]`).first();
    await expect(universe).toBeVisible();
    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('universe page shows its illustration, description and records', async ({ page }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/lore/the-halcyon-reach/');

    await expect(page.locator('h1')).toContainText('The Halcyon Reach');
    const image = page.locator('.universe-hero img, .universe-figure img').first();
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('alt', /.+/);
    expect(await image.getAttribute('src')).toMatch(/^\/zaarchive\/_astro\/.+\.webp$/);
    const decoded = await image.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
    expect(decoded).toBe(true);

    // Every record in the universe is linked with its own stable URL.
    const recordLinks = page.locator(
      `a[href^="${archivePath('/lore/the-halcyon-reach/')}"]:not([href="${archivePath('/lore/the-halcyon-reach/')}"]):not([href="${archivePath('/lore/')}"])`,
    );
    expect(await recordLinks.count()).toBeGreaterThanOrEqual(5);

    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('lore record carries the fictional banner, relationships, timeline and in-universe sources', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    await gotoArchive(page, '/lore/the-halcyon-reach/mara-venn/');

    await expect(page.locator('.article-title')).toHaveText('Mara Venn');
    await expect(page.locator('.article-labels .badge', { hasText: 'Fictional record' })).toBeVisible();

    const banner = page.locator('.lore-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText('Fictional record · The Halcyon Reach');
    await expect(banner).toContainText('not claims about the real world');

    // Relationships list typed links to other lore records inside the same universe.
    await expect(page.locator('#relationships-title')).toBeVisible();
    const relations = page.locator('.relations-list .relation-item');
    expect(await relations.count()).toBeGreaterThanOrEqual(3);
    const firstRelation = relations.first();
    await expect(firstRelation.locator('.relation-type')).toHaveText('Member of');
    await expect(firstRelation.locator('a.relation-target')).toHaveAttribute(
      'href',
      archivePath('/lore/the-halcyon-reach/lantern-cartographers/'),
    );

    // Timeline items; some link to records in the same universe.
    const timelineItems = page.locator('ol.timeline li');
    expect(await timelineItems.count()).toBeGreaterThanOrEqual(4);
    await expect(page.locator('ol.timeline .timeline-date').first()).toContainText('LC');
    const timelineLink = page.locator('ol.timeline a').first();
    await expect(timelineLink).toHaveAttribute(
      'href',
      /^\/zaarchive\/lore\/the-halcyon-reach\/[a-z0-9-]+\/$/,
    );

    // In-universe references are labelled so fiction is not mistaken for fact.
    await expect(page.locator('#references-title')).toHaveText('Sources & in-universe references');
    await expect(page.locator('.references')).toContainText('part of the fiction');

    // The record's raw Markdown is available under the lore namespace.
    const rawLink = page.locator('.article-end a', { hasText: 'Raw Markdown' });
    await expect(rawLink).toHaveAttribute(
      'href',
      archivePath('/lore/the-halcyon-reach/mara-venn.md'),
    );

    // JSON-LD marks the record as a fictional creative work.
    const parsed = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).map((raw) => JSON.parse(raw));
    const recordLd = parsed.find((item) => item.headline === 'Mara Venn');
    expect(recordLd).toBeTruthy();
    expect(recordLd.genre).toBe('Fictional record');
    expect(recordLd.isPartOf.genre).toBe('Fictional universe');
    expect(recordLd.isPartOf.url).toBe(
      'https://itztotalynotsam.github.io/zaarchive/lore/the-halcyon-reach/',
    );

    await expectNoHorizontalOverflow(page);
    expect(issues).toEqual([]);
  });

  test('lore records are in lore search results and never mixed into articles', async ({
    page,
    request,
  }) => {
    // Raw Markdown endpoint.
    const raw = await request.get(archivePath('/lore/the-halcyon-reach/mara-venn.md'));
    expect(raw.status()).toBe(200);
    expect(raw.headers()['content-type']).toContain('text/markdown');
    const body = await raw.text();
    expect(body.startsWith('---\n')).toBe(true);
    expect(body).toContain('universe: "the-halcyon-reach"');
    expect(body).toContain('entityType: "character"');
    expect(body).toContain('relationships:');

    // Search for a lore-only alias returns the lore record, marked as fictional.
    await gotoArchive(page, '/search/?q=Left-Handed%20Cartographer');
    const result = page.locator('[data-local-results] .search-result.is-lore').first();
    await expect(result).toBeVisible();
    await expect(result).toContainText('Fictional record');
    await expect(result.locator('a').first()).toHaveAttribute(
      'href',
      archivePath('/lore/the-halcyon-reach/mara-venn/'),
    );

    // The article directory does not contain lore records.
    await gotoArchive(page, '/articles/');
    expect(await page.locator('[data-article-card]').count()).toBeGreaterThan(0);
    expect(await page.locator('[data-article-card][data-category^="the-halcyon-reach"]').count()).toBe(0);
    expect(await page.locator('[data-article-card] a[href^="/zaarchive/lore/"]').count()).toBe(0);
  });

  test('unknown lore path returns 404', async ({ page }) => {
    const response = await page.goto(archivePath('/lore/the-halcyon-reach/not-a-record/'));
    expect(response?.status()).toBe(404);
    await expect(page.locator('.error-code')).toHaveText('404');
    await expect(page.locator('h1')).toHaveText('This shelf is empty');
  });
});
