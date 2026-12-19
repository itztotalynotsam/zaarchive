import { expect, test, type Page, type Route } from '@playwright/test';
import { archivePath, gotoArchive, WIKI_API_PATTERN, wikiSearchPayload, watchPageIssues } from './helpers';

const REQUIRED_LOCAL_EMPTY = 'No matching article in ZAARCHIVE. Try searching Wikipedia.';
const REQUIRED_CTA = 'Missing from ZAARCHIVE? Consider documenting this topic.';

interface WikiMock {
  (route: Route): Promise<void> | void;
}

/** Intercept calls to the Wikipedia API and answer with CORS-friendly JSON. */
async function mockWikipedia(page: Page, handler: WikiMock): Promise<void> {
  await page.route(WIKI_API_PATTERN, async (route) => {
    await handler(route);
  });
}

async function fulfillJson(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({
    status,
    contentType: 'application/json; charset=utf-8',
    headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify(body),
  });
}

test.describe('Local-first search page', () => {
  test('idle state explains search and keeps both required fallback strings ready', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    let wikiCalls = 0;
    // The index is loaded lazily: nothing may fetch it while the page sits idle.
    const indexRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('search-index.json')) indexRequests.push(request.url());
    });
    await mockWikipedia(page, async (route) => {
      wikiCalls += 1;
      await fulfillJson(route, wikiSearchPayload([]));
    });

    await gotoArchive(page, '/search/');
    await expect(page.locator('[data-search-idle]')).toBeVisible();
    await expect(page.locator('[data-local-section]')).toBeHidden();
    await expect(page.locator('[data-wiki-panel]')).toBeHidden();
    await expect(page.locator('[data-search-status]')).toHaveText('');

    // Required strings exist in the zero-match panel and are shown verbatim when needed.
    const localEmpty = page.locator('[data-local-empty]');
    expect(await localEmpty.textContent()).toContain(REQUIRED_LOCAL_EMPTY);
    expect(await localEmpty.textContent()).toContain(REQUIRED_CTA);

    // Direct Wikipedia search is available before any query.
    const direct = page.locator('.search-controls a[data-wiki-direct]');
    await expect(direct).toHaveAttribute('href', 'https://en.wikipedia.org/');
    await expect(direct).toHaveAttribute('target', '_blank');
    await expect(direct).toHaveAttribute('rel', /noopener/);

    await page.waitForTimeout(250);
    await expect.poll(() => wikiCalls).toBe(0);
    expect(indexRequests).toEqual([]);
    expect(issues).toEqual([]);
  });

  test('local results appear for a partial query without contacting Wikipedia', async ({ page }) => {
    const issues = watchPageIssues(page);
    let wikiCalls = 0;
    await mockWikipedia(page, async (route) => {
      wikiCalls += 1;
      await fulfillJson(route, wikiSearchPayload([{ title: 'Should not be called' }]));
    });

    await gotoArchive(page, '/search/?q=orange');
    await expect(page.locator('[data-search-input]')).toHaveValue('orange');

    const results = page.locator('[data-local-results] .search-result');
    await expect(results.first()).toBeVisible();
    const firstTitle = results.first().locator('.search-result-title a');
    await expect(firstTitle).toHaveText('Orange Slovakia');
    await expect(firstTitle).toHaveAttribute('href', archivePath('/articles/orange-slovakia/'));
    await expect(page.locator('[data-local-title]')).toContainText('Local results (');
    await expect(page.locator('[data-local-empty]')).toBeHidden();
    await expect(page.locator('[data-wiki-panel]')).toBeHidden();
    await expect(page.locator('[data-wiki-loading]')).toBeHidden();
    await expect(page.locator('[data-search-status]')).toContainText('in ZAARCHIVE for “orange”');

    // Wikipedia was never contacted because local results existed.
    await page.waitForTimeout(300);
    expect(wikiCalls).toBe(0);

    // Direct Wikipedia search tracks the query and opens in a new tab.
    const direct = page.locator('.search-controls a[data-wiki-direct]');
    await expect(direct).toHaveAttribute(
      'href',
      'https://en.wikipedia.org/w/index.php?search=orange&title=Special:Search&fulltext=1',
    );
    await expect(direct).toHaveAttribute('target', '_blank');
    await expect(direct).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('[data-wiki-direct-label]')).toContainText('orange');

    // A result tag chip re-runs the search in place as a tag filter.
    const tagChip = results.first().locator('.search-result-tags a.tag').first();
    const tagLabel = (await tagChip.innerText()).trim();
    await tagChip.click();
    await expect(page.locator('[data-search-input]')).toHaveValue(`tag:"${tagLabel}"`);
    await expect(page.locator('[data-local-results] .search-result').first()).toBeVisible();
    expect(wikiCalls).toBe(0);

    // Clearing the input returns to the idle state and removes ?q from the URL.
    await page.locator('[data-search-input]').fill('');
    await expect(page.locator('[data-search-idle]')).toBeVisible();
    await expect(page.locator('[data-local-section]')).toBeHidden();
    expect(new URL(page.url()).searchParams.get('q')).toBeNull();
    expect(issues).toEqual([]);
  });

  test('prefix, fuzzy and qualifier-only queries work through the UI', async ({ page }) => {
    const issues = watchPageIssues(page);
    await mockWikipedia(page, async (route) => {
      await fulfillJson(route, wikiSearchPayload([]));
    });

    // Prefix.
    await gotoArchive(page, '/search/?q=auror');
    await expect(
      page.locator('[data-local-results] .search-result-title a').first(),
    ).toHaveText('Aurora Borealis');

    // Minor typo.
    await page.locator('[data-search-input]').fill('debuging');
    await page.locator('[data-search-form] button[type="submit"]').click();
    await expect(page).toHaveURL(/[?&]q=debuging/);
    await expect(
      page.locator('[data-local-results] .search-result-title a').first(),
    ).toHaveText('Rubber Duck Debugging');

    // Tag qualifier only.
    await page.locator('[data-search-input]').fill('tag:"Funny"');
    await page.locator('[data-search-form] button[type="submit"]').click();
    const funny = page.locator('[data-local-results] .search-result');
    await expect(funny.first()).toBeVisible();
    const funnyTitles = await funny.locator('.search-result-title').allInnerTexts();
    expect(funnyTitles.length).toBeGreaterThan(0);
    expect(funnyTitles.join(' | ')).toMatch(/Egg|Dress|Duck|Banana/i);

    // Category qualifier only.
    await page.locator('[data-search-input]').fill('category:"Mobile Networks"');
    await page.locator('[data-search-form] button[type="submit"]').click();
    const mobile = page.locator('[data-local-results] .search-result');
    await expect(mobile.first()).toBeVisible();
    const mobileTitles = (await mobile.locator('.search-result-title').allInnerTexts()).join(' | ');
    expect(mobileTitles).toMatch(/5G|Slovak Telecom/i);
    await expect(page.locator('[data-search-status]')).toContainText('in ZAARCHIVE');
    expect(issues).toEqual([]);
  });

  test('zero local matches show required strings and fall back to an attributed, labelled Wikipedia search', async ({
    page,
  }) => {
    const issues = watchPageIssues(page);
    const apiRequests: URL[] = [];
    // Hold the mocked response until the test has observed the loading state.
    let releaseWiki!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseWiki = resolve;
    });

    await mockWikipedia(page, async (route) => {
      apiRequests.push(new URL(route.request().url()));
      await gate;
      await fulfillJson(
        route,
        wikiSearchPayload([
          {
            title: 'Zzzxq topic',
            snippet:
              'The <span class="searchmatch">Zzzxq</span> topic is a mocked encyclopedia article about nothing in particular.',
          },
          {
            title: 'Zzzxq (disambiguation)',
            snippet: 'Topics referred to by the same term.',
          },
        ]),
      );
    });

    await gotoArchive(page, '/search/');
    await page.locator('[data-search-input]').fill('zzzxq topic');
    await page.locator('[data-search-form] button[type="submit"]').click();

    // Local empty state appears with the exact required copy.
    const localEmpty = page.locator('[data-local-empty]');
    await expect(localEmpty).toBeVisible();
    await expect(localEmpty.locator('.search-empty-title')).toHaveText(REQUIRED_LOCAL_EMPTY);
    await expect(localEmpty.locator('.search-empty-cta')).toHaveText(REQUIRED_CTA);
    await expect(localEmpty).toContainText('Consider documenting this topic');
    await expect(localEmpty.locator('a[href="' + archivePath('/contribute/') + '"]')).toBeVisible();
    await expect(page.locator('[data-local-results] .search-result')).toHaveCount(0);
    await expect(page.locator('[data-local-title]')).toHaveText('No local matches');

    // Loading state while the request is in flight.
    await expect(page.locator('[data-wiki-panel]')).toBeVisible();
    await expect(page.locator('[data-wiki-loading]')).toBeVisible();
    await expect(page.locator('[data-wiki-loading]')).toContainText('Searching Wikipedia');
    await expect(page.locator('[data-wiki-panel]')).toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('[data-search-status]')).toContainText('No local matches in ZAARCHIVE');
    expect(apiRequests).toHaveLength(1);

    // Release the mocked response; results are attributed, separated from local
    // results, and open in a new tab.
    releaseWiki();
    const wikiResults = page.locator('[data-wiki-results] .wiki-result');
    await expect(wikiResults).toHaveCount(2);
    await expect(page.locator('[data-wiki-loading]')).toBeHidden();
    await expect(page.locator('[data-wiki-panel]')).toHaveAttribute('aria-busy', 'false');
    await expect(page.locator('[data-wiki-error]')).toBeHidden();

    const firstLink = wikiResults.first().locator('h3 a');
    await expect(firstLink).toHaveText(/Zzzxq topic/);
    await expect(firstLink).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Zzzxq_topic');
    await expect(firstLink).toHaveAttribute('target', '_blank');
    await expect(firstLink).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(wikiResults.first().locator('.wiki-snippet mark')).toHaveText('Zzzxq');

    const wikiPanel = page.locator('[data-wiki-panel]');
    await expect(wikiPanel).toContainText('not part of ZAARCHIVE');
    await expect(wikiPanel).toContainText('Creative Commons Attribution-ShareAlike 4.0 License');
    const attributionLinks = wikiPanel.locator('.wiki-foot a');
    await expect(attributionLinks).toHaveCount(2);
    for (const link of await attributionLinks.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }

    // The status explicitly labels the results as external and never merged.
    await expect(page.locator('[data-search-status]')).toContainText(
      'No matching article in ZAARCHIVE. Showing 2 Wikipedia results for “zzzxq topic” — external, not part of the archive.',
    );

    // The API request is the official MediaWiki search endpoint with expected parameters.
    expect(apiRequests).toHaveLength(1);
    const api = apiRequests[0];
    expect(api.origin + api.pathname).toBe('https://en.wikipedia.org/w/api.php');
    expect(api.searchParams.get('action')).toBe('query');
    expect(api.searchParams.get('list')).toBe('search');
    expect(api.searchParams.get('srsearch')).toBe('zzzxq topic');
    expect(api.searchParams.get('format')).toBe('json');
    expect(api.searchParams.get('origin')).toBe('*');
    expect(api.searchParams.get('srlimit')).toBe('5');

    // URL reflects the query for shareable state.
    expect(new URL(page.url()).searchParams.get('q')).toBe('zzzxq topic');

    // Retrying from the local empty CTA asks Wikipedia again.
    await page.locator('[data-wiki-trigger]').click();
    await expect.poll(() => apiRequests.length).toBe(2);
    await expect(page.locator('[data-wiki-results] .wiki-result')).toHaveCount(2);
    expect(issues).toEqual([]);
  });

  test('Wikipedia snippets are sanitised: only text and <mark> are rendered', async ({ page }) => {
    await mockWikipedia(page, async (route) => {
      await fulfillJson(
        route,
        wikiSearchPayload([
          {
            title: 'Sanitiser check',
            snippet:
              '<span class="searchmatch">Safe</span> text <img src="x" onerror="window.__xss=1"> <script>window.__xss=2</script><a href="javascript:window.__xss=3">bad link</a> end.',
          },
        ]),
      );
    });

    await gotoArchive(page, '/search/?q=zzzxq%20sanitiser');
    const snippet = page.locator('[data-wiki-results] .wiki-snippet').first();
    await expect(snippet).toBeVisible();
    await expect(snippet.locator('mark')).toHaveText('Safe');
    await expect(snippet.locator('img, script, a, iframe')).toHaveCount(0);
    await expect(snippet).toContainText('text');
    await expect(snippet).toContainText('end.');
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    // Only the title link exists in the result card.
    await expect(page.locator('[data-wiki-results] .wiki-result a')).toHaveCount(1);
  });

  test('Wikipedia error state is clear and keeps direct search available', async ({ page }) => {
    await mockWikipedia(page, async (route) => {
      await fulfillJson(route, { error: { code: 'unavailable', info: 'Mocked outage' } }, 503);
    });

    await gotoArchive(page, '/search/?q=zzzxq%20outage');
    const localEmpty = page.locator('[data-local-empty]');
    await expect(localEmpty).toBeVisible();
    await expect(localEmpty.locator('.search-empty-title')).toHaveText(REQUIRED_LOCAL_EMPTY);
    await expect(localEmpty.locator('.search-empty-cta')).toHaveText(REQUIRED_CTA);

    const errorBox = page.locator('[data-wiki-error]');
    await expect(errorBox).toBeVisible();
    await expect(errorBox).toContainText('Wikipedia could not be reached right now');
    await expect(page.locator('[data-wiki-loading]')).toBeHidden();
    await expect(page.locator('[data-wiki-panel]')).toHaveAttribute('aria-busy', 'false');
    await expect(page.locator('[data-search-status]')).toContainText(
      'Wikipedia could not be reached right now',
    );

    const direct = errorBox.locator('a[data-wiki-direct]');
    await expect(direct).toHaveAttribute('target', '_blank');
    await expect(direct).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(direct).toHaveAttribute(
      'href',
      'https://en.wikipedia.org/w/index.php?search=zzzxq%20outage&title=Special:Search&fulltext=1',
    );
    await expect(page.locator('[data-wiki-results] .wiki-result')).toHaveCount(0);
  });

  test('network failure is handled like an error and a zero-result Wikipedia response has its own state', async ({
    page,
  }) => {
    let mode: 'abort' | 'empty' = 'abort';
    await page.route(WIKI_API_PATTERN, async (route) => {
      if (mode === 'abort') await route.abort('failed');
      else await fulfillJson(route, wikiSearchPayload([]));
    });

    await gotoArchive(page, '/search/?q=zzzxq%20network');
    await expect(page.locator('[data-wiki-error]')).toBeVisible();
    await expect(page.locator('[data-search-status]')).toContainText('could not be reached');

    mode = 'empty';
    await page.locator('[data-wiki-trigger]').click();
    await expect(page.locator('[data-wiki-none]')).toBeVisible();
    await expect(page.locator('[data-wiki-error]')).toBeHidden();
    await expect(page.locator('[data-wiki-none]')).toContainText('Wikipedia returned no results');
    await expect(page.locator('[data-search-status]')).toContainText('No Wikipedia results');
  });

  test('Wikipedia-only mode searches Wikipedia even when local matches exist', async ({ page }) => {
    const issues = watchPageIssues(page);
    const apiRequests: URL[] = [];
    await mockWikipedia(page, async (route) => {
      apiRequests.push(new URL(route.request().url()));
      await fulfillJson(
        route,
        wikiSearchPayload([
          { title: 'Orange (fruit)', snippet: 'A <span class="searchmatch">citrus</span> fruit.' },
          { title: 'Orange (colour)', snippet: 'A colour.' },
        ]),
      );
    });

    await gotoArchive(page, '/search/');
    const wikiMode = page.locator('[data-search-mode="wiki"]');
    const localMode = page.locator('[data-search-mode="local"]');
    await expect(localMode).toHaveAttribute('aria-pressed', 'true');
    await wikiMode.click();
    await expect(wikiMode).toHaveAttribute('aria-pressed', 'true');
    await expect(localMode).toHaveAttribute('aria-pressed', 'false');

    await page.locator('[data-search-input]').fill('orange');
    await page.locator('[data-search-form] button[type="submit"]').click();

    await expect(page.locator('[data-wiki-results] .wiki-result')).toHaveCount(2);
    await expect(page.locator('[data-local-section]')).toBeHidden();
    await expect(page.locator('[data-local-results] .search-result')).toHaveCount(0);
    expect(apiRequests).toHaveLength(1);
    expect(apiRequests[0].searchParams.get('srsearch')).toBe('orange');
    await expect(page.locator('[data-search-status]')).toContainText(
      'Showing 2 Wikipedia results for “orange” — external, not part of the archive.',
    );
    const url = new URL(page.url());
    expect(url.searchParams.get('q')).toBe('orange');
    expect(url.searchParams.get('mode')).toBe('wiki');

    // Reloading the URL keeps Wikipedia-only mode.
    await page.reload();
    await expect(page.locator('[data-search-mode="wiki"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-search-input]')).toHaveValue('orange');
    await expect(page.locator('[data-wiki-results] .wiki-result')).toHaveCount(2);
    await expect(page.locator('[data-local-section]')).toBeHidden();

    // Switching back to local mode searches the archive and hides the wiki panel.
    await localMode.click();
    await expect(page.locator('[data-local-results] .search-result').first()).toBeVisible();
    await expect(page.locator('[data-wiki-panel]')).toBeHidden();
    await expect(page.locator('[data-search-status]')).toContainText('in ZAARCHIVE for “orange”');
    expect(new URL(page.url()).searchParams.get('mode')).toBeNull();
    expect(issues).toEqual([]);
  });

  test('if the local index fails to load, the page degrades to Wikipedia with a clear notice', async ({
    page,
  }) => {
    await page.route('**/search-index.json', (route) =>
      route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }),
    );
    await mockWikipedia(page, async (route) => {
      await fulfillJson(route, wikiSearchPayload([{ title: 'Orange Slovakia (mocked)' }]));
    });

    await gotoArchive(page, '/search/?q=orange');
    await expect(page.locator('[data-local-title]')).toHaveText('Local index unavailable');
    await expect(page.locator('[data-local-empty]')).toBeVisible();
    await expect(page.locator('[data-local-empty] .search-empty-title')).toHaveText(
      REQUIRED_LOCAL_EMPTY,
    );
    await expect(page.locator('[data-wiki-results] .wiki-result')).toHaveCount(1);
    await expect(page.locator('[data-wiki-results] .wiki-result h3 a')).toHaveAttribute(
      'target',
      '_blank',
    );
  });
});
