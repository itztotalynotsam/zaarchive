import { expect, type Page } from '@playwright/test';

/** Deployment base path from site.config.mjs. */
export const BASE = '/zaarchive';

/** A base-less archive path, e.g. archivePath('/articles/') => '/zaarchive/articles/'. */
export function archivePath(path: string): string {
  if (!path.startsWith('/')) throw new Error(`archivePath expects a leading slash, got "${path}"`);
  return path === '/' ? `${BASE}/` : `${BASE}${path}`;
}

/**
 * Attach listeners that collect console errors, uncaught page errors and failed
 * requests. Tests call this before navigating and assert the list is empty.
 */
export function watchPageIssues(page: Page): string[] {
  const issues: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') issues.push(`console.error: ${message.text()}`);
  });
  page.on('pageerror', (error) => {
    issues.push(`pageerror: ${error.message}`);
  });
  page.on('requestfailed', (request) => {
    const failure = request.failure()?.errorText ?? 'failed';
    // Aborted requests are expected when a test deliberately cancels navigation or fetches.
    if (failure.includes('ERR_ABORTED')) return;
    issues.push(`requestfailed: ${request.url()} (${failure})`);
  });
  return issues;
}

/** Navigate to an archive path and wait for the page to settle. */
export async function gotoArchive(page: Page, path: string): Promise<void> {
  const response = await page.goto(archivePath(path), { waitUntil: 'load' });
  expect(response, `No response when navigating to ${path}`).not.toBeNull();
  expect(response!.status(), `Unexpected status for ${path}`).toBeLessThan(400);
}

/** Assert that the page does not overflow horizontally at the current viewport. */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    overflow.scrollWidth,
    `Page overflows horizontally: ${overflow.scrollWidth}px > ${overflow.clientWidth}px`,
  ).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

/** Mock payloads for the MediaWiki Search API. */
export const WIKI_API_PATTERN = '**/w/api.php*';

export function wikiSearchPayload(
  results: Array<{ title: string; snippet?: string; pageid?: number; wordcount?: number }>,
): Record<string, unknown> {
  return {
    batchcomplete: '',
    query: {
      searchinfo: { totalhits: results.length },
      search: results.map((result, index) => ({
        ns: 0,
        title: result.title,
        pageid: result.pageid ?? 1000 + index,
        size: 4200,
        wordcount: result.wordcount ?? 650,
        timestamp: '2026-01-02T03:04:05Z',
        snippet:
          result.snippet ??
          `<span class="searchmatch">${result.title}</span> is a mocked Wikipedia result.`,
      })),
    },
  };
}
