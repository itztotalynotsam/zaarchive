/**
 * Local-first search page.
 *
 * 1. Loads the build-time MiniSearch index lazily on first use (only on /search/).
 * 2. Runs local queries with partial/prefix/fuzzy matching and tag/category qualifiers.
 * 3. If nothing matches locally (or the visitor picks "Wikipedia only"), queries the
 *    official MediaWiki API from the browser and renders clearly attributed results.
 * 4. Wikipedia results are never merged into the local list, their snippets are
 *    sanitised by rebuilding them from parsed DOM text, and every link opens in a
 *    new tab.
 */
import MiniSearch, { type SearchResult } from 'minisearch';
import {
  MINISEARCH_OPTIONS,
  parseSearchQuery,
  runLocalSearch,
  wikipediaApiUrl,
  wikipediaArticleUrl,
  wikipediaSearchUrl,
  type ParsedQuery,
  type SearchDocument,
  type SearchIndexPayload,
} from '../lib/search';
import { tagSearchPath, withBase } from '../lib/url';

interface WikiSearchResult {
  title: string;
  snippet?: string;
  pageid?: number;
  size?: number;
  wordcount?: number;
  timestamp?: string;
}

interface WikipediaApiResponse {
  query?: { search?: WikiSearchResult[] };
  error?: { code?: string; info?: string };
}

type Mode = 'local' | 'wiki';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === 'string' && value.length > 0) {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Convert a Wikipedia snippet (HTML with <span class="searchmatch"> highlights)
 * into safe DOM nodes. No remote markup is ever inserted as HTML: only text
 * nodes and freshly created <mark> elements are produced.
 */
function sanitizeSnippet(snippet: string): DocumentFragment {
  const doc = new DOMParser().parseFromString(snippet, 'text/html');
  const fragment = document.createDocumentFragment();

  const walk = (node: Node, parent: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        parent.appendChild(document.createTextNode(child.textContent ?? ''));
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const element = child as Element;
        if (element.classList.contains('searchmatch')) {
          const mark = document.createElement('mark');
          mark.textContent = element.textContent ?? '';
          parent.appendChild(mark);
        } else {
          walk(child, parent);
        }
      }
    }
  };

  walk(doc.body, fragment);
  return fragment;
}

function initSearch(root: HTMLElement): void {
  const language = root.dataset.wikiLanguage || 'en';
  const limit = Number(root.dataset.wikiLimit || '5') || 5;
  const wikiHome = `https://${language}.wikipedia.org/`;

  const form = root.querySelector<HTMLFormElement>('[data-search-form]');
  const input = root.querySelector<HTMLInputElement>('[data-search-input]');
  const status = root.querySelector<HTMLElement>('[data-search-status]');
  const localSection = root.querySelector<HTMLElement>('[data-local-section]');
  const localTitle = root.querySelector<HTMLElement>('[data-local-title]');
  const localResults = root.querySelector<HTMLElement>('[data-local-results]');
  const localEmpty = root.querySelector<HTMLElement>('[data-local-empty]');
  const wikiPanel = root.querySelector<HTMLElement>('[data-wiki-panel]');
  const wikiLoading = root.querySelector<HTMLElement>('[data-wiki-loading]');
  const wikiError = root.querySelector<HTMLElement>('[data-wiki-error]');
  const wikiNone = root.querySelector<HTMLElement>('[data-wiki-none]');
  const wikiResults = root.querySelector<HTMLElement>('[data-wiki-results]');
  const idle = root.querySelector<HTMLElement>('[data-search-idle]');
  const wikiTrigger = root.querySelector<HTMLButtonElement>('[data-wiki-trigger]');
  const modeButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-search-mode]'),
  );

  if (
    !form ||
    !input ||
    !status ||
    !localSection ||
    !localTitle ||
    !localResults ||
    !localEmpty ||
    !wikiPanel ||
    !wikiLoading ||
    !wikiError ||
    !wikiNone ||
    !wikiResults ||
    !idle
  ) {
    return;
  }

  let mode: Mode = 'local';
  let runId = 0;
  let wikiController: AbortController | null = null;
  let indexPromise: Promise<MiniSearch<SearchDocument>> | null = null;

  function loadIndex(): Promise<MiniSearch<SearchDocument>> {
    if (!indexPromise) {
      indexPromise = fetch(withBase('/search-index.json'), {
        headers: { Accept: 'application/json' },
      })
        .then((response) => {
          if (!response.ok) throw new Error(`Search index request failed (${response.status})`);
          return response.json() as Promise<SearchIndexPayload>;
        })
        .then((payload) => MiniSearch.loadJS<SearchDocument>(payload.index, MINISEARCH_OPTIONS))
        .catch((error: unknown) => {
          indexPromise = null;
          throw error;
        });
    }
    return indexPromise;
  }

  function updateDirectLinks(raw: string): void {
    const trimmed = raw.trim();
    const href = trimmed ? wikipediaSearchUrl(trimmed, language) : wikiHome;
    root.querySelectorAll<HTMLAnchorElement>('a[data-wiki-direct]').forEach((link) => {
      link.href = href;
    });
    const label = root.querySelector<HTMLElement>('[data-wiki-direct-label]');
    if (label) {
      label.textContent = trimmed ? `Search Wikipedia for “${trimmed}”` : 'Search Wikipedia directly';
    }
  }

  function syncUrl(raw: string): void {
    const url = new URL(window.location.href);
    if (raw) url.searchParams.set('q', raw);
    else url.searchParams.delete('q');
    if (mode === 'wiki') url.searchParams.set('mode', 'wiki');
    else url.searchParams.delete('mode');
    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, '', next);
  }

  function updateModeButtons(): void {
    modeButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.searchMode === mode));
    });
  }

  function showIdle(): void {
    idle!.hidden = false;
    localSection!.hidden = true;
    localResults!.replaceChildren();
    localResults!.hidden = false;
    localEmpty!.hidden = true;
    wikiPanel!.hidden = true;
    wikiPanel!.setAttribute('aria-busy', 'false');
    wikiResults!.replaceChildren();
    status!.textContent = '';
  }

  function buildWikiQuery(raw: string, parsed: ParsedQuery): string {
    if (parsed.text) return parsed.text;
    const qualifiers = [...parsed.categories, ...parsed.tags].join(' ').trim();
    return qualifiers || raw;
  }

  function renderLocalResults(hits: SearchResult[]): void {
    const fragment = document.createDocumentFragment();
    for (const hit of hits) {
      const isLore = hit.kind === 'lore';
      const card = el('article', `search-result${isLore ? ' is-lore' : ''}`);

      const glyph = el('span', `record-glyph${isLore ? ' is-lore' : ''}`, isLore ? 'LOR' : 'ART');
      glyph.setAttribute('aria-hidden', 'true');

      const body = el('div');
      const title = el('h3', 'search-result-title');
      const link = el('a', undefined, String(hit.title ?? ''));
      link.href = String(hit.url ?? '#');
      title.append(link);

      const description = el('p', 'search-result-desc', String(hit.description ?? ''));

      const meta = el('div', 'record-meta');
      meta.style.marginTop = '10px';
      if (isLore) {
        meta.append(
          el('span', 'is-blue', 'Fictional record'),
          el('span', 'sep', '/'),
          el('span', '', String(hit.universeName ?? '')),
          el('span', 'sep', '/'),
          el('span', '', String(hit.entityLabel ?? '')),
        );
      } else {
        meta.append(
          el('span', 'is-green', String(hit.typeLabel ?? 'Article')),
          el('span', 'sep', '/'),
          el('span', '', String(hit.category ?? '')),
        );
      }

      body.append(title, description, meta);

      const tags = toList(hit.tags);
      if (tags.length > 0) {
        const tagList = el('div', 'tag-list search-result-tags');
        for (const tag of tags) {
          const tagLink = el('a', 'tag', tag);
          tagLink.href = withBase(tagSearchPath(tag));
          tagList.append(tagLink);
        }
        body.append(tagList);
      }

      card.append(glyph, body);
      fragment.append(card);
    }
    localResults!.replaceChildren(fragment);
  }

  function renderWikiResults(results: WikiSearchResult[]): void {
    const fragment = document.createDocumentFragment();
    for (const item of results) {
      const article = el('article', 'wiki-result');
      const heading = el('h3');
      const link = el('a');
      link.href = wikipediaArticleUrl(item.title, language);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.append(document.createTextNode(item.title));
      const external = el('span', 'ext', '↗');
      external.setAttribute('aria-hidden', 'true');
      link.append(external);
      heading.append(link);

      const snippet = el('p', 'wiki-snippet');
      snippet.append(sanitizeSnippet(item.snippet ?? ''));

      article.append(heading, snippet);
      fragment.append(article);
    }
    wikiResults!.replaceChildren(fragment);
  }

  function setWikiState(state: 'idle' | 'loading' | 'error' | 'empty' | 'results'): void {
    wikiLoading!.hidden = state !== 'loading';
    wikiError!.hidden = state !== 'error';
    wikiNone!.hidden = state !== 'empty';
    wikiResults!.hidden = state !== 'results';
    wikiPanel!.setAttribute('aria-busy', String(state === 'loading'));
    if (state === 'idle' || state === 'loading' || state === 'empty') {
      wikiResults!.replaceChildren();
    }
  }

  async function runWikipedia(
    query: string,
    raw: string,
    myRun: number,
    options: { fallback?: boolean } = {},
  ): Promise<void> {
    if (myRun !== runId) return;
    const fallback = options.fallback === true;
    idle!.hidden = true;
    wikiPanel!.hidden = false;
    setWikiState('loading');

    wikiController?.abort();
    const controller = new AbortController();
    wikiController = controller;
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(wikipediaApiUrl(query, language, limit), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Wikipedia API responded with ${response.status}`);
      const data = (await response.json()) as WikipediaApiResponse;
      if (data?.error) throw new Error(data.error.info ?? 'Wikipedia API error');
      if (myRun !== runId) return;

      const results = Array.isArray(data?.query?.search) ? data.query.search : [];
      if (results.length === 0) {
        setWikiState('empty');
        status!.textContent = fallback
          ? `No matching article in ZAARCHIVE and no Wikipedia results for “${raw}”.`
          : `No Wikipedia results for “${raw}”. Try different keywords.`;
        return;
      }

      renderWikiResults(results);
      setWikiState('results');
      const count = results.length;
      status!.textContent = fallback
        ? `No matching article in ZAARCHIVE. Showing ${count} Wikipedia ${count === 1 ? 'result' : 'results'} for “${raw}” — external, not part of the archive.`
        : `Showing ${count} Wikipedia ${count === 1 ? 'result' : 'results'} for “${raw}” — external, not part of the archive.`;
    } catch (error) {
      if (myRun !== runId) return;
      console.warn('[ZAARCHIVE search] Wikipedia request failed', error);
      setWikiState('error');
      status!.textContent =
        'Wikipedia could not be reached right now. You can open the Wikipedia search directly instead.';
    } finally {
      window.clearTimeout(timeout);
      if (wikiController === controller) wikiController = null;
    }
  }

  async function execute(rawInput: string, options: { updateUrl?: boolean } = {}): Promise<void> {
    const raw = rawInput.replace(/\s+/g, ' ').trim();
    const { updateUrl = true } = options;
    const parsed = parseSearchQuery(raw);
    updateDirectLinks(raw);
    if (updateUrl) syncUrl(raw);

    const myRun = ++runId;
    wikiController?.abort();
    wikiController = null;

    if (!parsed.hasQuery) {
      showIdle();
      return;
    }

    idle!.hidden = true;

    if (mode === 'wiki') {
      localSection!.hidden = true;
      localEmpty!.hidden = true;
      localResults!.replaceChildren();
      status!.textContent = `Searching Wikipedia for “${raw}”…`;
      await runWikipedia(buildWikiQuery(raw, parsed), raw, myRun);
      return;
    }

    status!.textContent = `Searching ZAARCHIVE for “${raw}”…`;
    let hits: SearchResult[] = [];
    let indexFailed = false;
    try {
      const index = await loadIndex();
      if (myRun !== runId) return;
      hits = runLocalSearch(index, parsed);
    } catch (error) {
      if (myRun !== runId) return;
      console.error('[ZAARCHIVE search] Local index failed to load', error);
      indexFailed = true;
    }
    if (myRun !== runId) return;

    localSection!.hidden = false;
    localEmpty!.hidden = true;

    if (hits.length > 0) {
      localTitle!.textContent = `Local results (${hits.length})`;
      localResults!.hidden = false;
      renderLocalResults(hits);
      wikiPanel!.hidden = true;
      setWikiState('idle');
      status!.textContent = `${hits.length} ${hits.length === 1 ? 'result' : 'results'} in ZAARCHIVE for “${raw}”. Wikipedia search is still available above.`;
      return;
    }

    // No local matches: offer the contributor prompt and fall back to Wikipedia.
    localTitle!.textContent = indexFailed ? 'Local index unavailable' : 'No local matches';
    localResults!.replaceChildren();
    localResults!.hidden = true;
    localEmpty!.hidden = false;

    const wikiQuery = buildWikiQuery(raw, parsed);
    status!.textContent = indexFailed
      ? 'The local search index could not be loaded — asking Wikipedia instead…'
      : 'No local matches in ZAARCHIVE — asking Wikipedia…';
    await runWikipedia(wikiQuery, raw, myRun, { fallback: true });
  }

  // --- Events -------------------------------------------------------------

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void execute(input.value);
  });

  input.addEventListener('input', () => {
    if (input.value.trim()) return;
    runId += 1;
    wikiController?.abort();
    wikiController = null;
    updateDirectLinks('');
    syncUrl('');
    showIdle();
  });

  modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const next: Mode = button.dataset.searchMode === 'wiki' ? 'wiki' : 'local';
      if (next === mode) return;
      mode = next;
      updateModeButtons();
      const raw = input.value.trim();
      if (raw) void execute(raw);
      else syncUrl('');
    });
  });

  wikiTrigger?.addEventListener('click', () => {
    const raw = input.value.trim();
    if (!raw) return;
    const parsed = parseSearchQuery(raw);
    updateDirectLinks(raw);
    const myRun = ++runId;
    status!.textContent = `Searching Wikipedia for “${raw}”…`;
    void runWikipedia(buildWikiQuery(raw, parsed), raw, myRun);
  });

  // Tag chips inside local results re-run the search in place.
  localResults.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const tagLink = target?.closest?.('a.tag') as HTMLAnchorElement | null;
    if (!tagLink) return;
    event.preventDefault();
    const url = new URL(tagLink.href, window.location.href);
    const query = url.searchParams.get('q') ?? '';
    input.value = query;
    void execute(query);
    input.focus();
  });

  // --- Initial state from the URL ----------------------------------------

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('q') ?? '';
  mode = params.get('mode') === 'wiki' ? 'wiki' : 'local';
  updateModeButtons();
  input.value = initialQuery;
  updateDirectLinks(initialQuery);

  if (initialQuery.trim()) {
    void execute(initialQuery, { updateUrl: false });
  } else {
    showIdle();
  }
}

function boot(): void {
  const root = document.querySelector<HTMLElement>('[data-search-root]');
  if (root) initSearch(root);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
