import MiniSearch, { type Options, type SearchResult } from 'minisearch';
import { normalizeText } from './text';

export interface SearchDocument {
  id: string;
  kind: 'article' | 'lore';
  title: string;
  description: string;
  url: string;
  rawUrl: string;
  tags: string[];
  category: string;
  categoryTitles: string[];
  categoryPath: string;
  categoryUrl: string;
  typeLabel: string;
  entityLabel?: string;
  universeName?: string;
  updated: string;
  created: string;
  readingMinutes: number;
  wordCount: number;
  featured: boolean;
  body: string;
}

export interface SearchIndexPayload {
  version: 1;
  generatedAt: string;
  count: number;
  index: ReturnType<MiniSearch<SearchDocument>['toJSON']>;
}

export interface ParsedQuery {
  /** Free-text part of the query, qualifiers removed. */
  text: string;
  tags: string[];
  categories: string[];
  /** True when the query contained at least one word or qualifier. */
  hasQuery: boolean;
}

export const SEARCH_FIELDS = ['title', 'description', 'tags', 'category', 'body'] as const;

export const SEARCH_STORE_FIELDS = [
  'kind',
  'title',
  'description',
  'url',
  'rawUrl',
  'tags',
  'category',
  'categoryTitles',
  'categoryPath',
  'categoryUrl',
  'typeLabel',
  'entityLabel',
  'universeName',
  'updated',
  'created',
  'readingMinutes',
  'wordCount',
  'featured',
] as const;

/**
 * Lowercase, accent-folded word tokenizer shared by the build-time indexer and
 * the browser searcher. Numbers are kept so "5g", "3gpp" and "340" work.
 */
export function tokenizeSearchText(text: string): string[] {
  return normalizeText(String(text))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export const MINISEARCH_OPTIONS: Options<SearchDocument> = {
  idField: 'id',
  fields: [...SEARCH_FIELDS],
  storeFields: [...SEARCH_STORE_FIELDS],
  tokenize: tokenizeSearchText,
  processTerm: (term) => term.toLowerCase(),
};

export function createSearchIndex(documents: SearchDocument[]): MiniSearch<SearchDocument> {
  const index = new MiniSearch<SearchDocument>(MINISEARCH_OPTIONS);
  index.addAll(documents);
  return index;
}

export function serializeSearchIndex(
  index: MiniSearch<SearchDocument>,
  generatedAt: string,
): SearchIndexPayload {
  return {
    version: 1,
    generatedAt,
    count: index.documentCount,
    index: index.toJSON(),
  };
}

/**
 * Parse a raw search box query into free text plus optional tag/category
 * filters. Supports `tag:slovakia`, `tag:"internet folklore"` and
 * `category:"Internet Folklore"`. Qualifiers combine with AND semantics.
 */
export function parseSearchQuery(raw: string): ParsedQuery {
  const tags: string[] = [];
  const categories: string[] = [];
  let remainder = String(raw ?? '');

  remainder = remainder.replace(
    /\b(tag|category):(?:"([^"]*)"|'([^']*)'|([^\s"]+))/gi,
    (_match, kind: string, doubleQuoted?: string, singleQuoted?: string, bare?: string) => {
      const value = (doubleQuoted ?? singleQuoted ?? bare ?? '').trim();
      if (value) {
        if (kind.toLowerCase() === 'tag') tags.push(normalizeText(value));
        else categories.push(normalizeText(value));
      }
      return ' ';
    },
  );

  const text = remainder.replace(/\s+/g, ' ').trim();
  return {
    text,
    tags: [...new Set(tags)],
    categories: [...new Set(categories)],
    hasQuery: text.length > 0 || tags.length > 0 || categories.length > 0,
  };
}

export interface QualifierFields {
  tags?: string[] | string | null;
  categoryTitles?: string[] | string | null;
  categoryPath?: string | null;
  category?: string | null;
}

function toStringList(value: string[] | string | null | undefined): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === 'string' && value.length > 0) return value.split(',');
  return [];
}

/** Return true if a stored search document satisfies every qualifier. */
export function matchesQualifiers(
  doc: QualifierFields,
  parsed: Pick<ParsedQuery, 'tags' | 'categories'>,
): boolean {
  if (parsed.tags.length) {
    const docTags = toStringList(doc.tags).map((tag) => normalizeText(tag));
    const ok = parsed.tags.every((tag) =>
      docTags.some((docTag) => docTag === tag || docTag.includes(tag)),
    );
    if (!ok) return false;
  }

  if (parsed.categories.length) {
    const titles = toStringList(doc.categoryTitles).map((title) => normalizeText(title));
    const fallbackTitles = String(doc.category ?? '')
      .split(' / ')
      .map((title) => normalizeText(title));
    const path = normalizeText(String(doc.categoryPath ?? ''));
    const pathSegments = path.split('/').map((segment) => segment.trim());
    const all = [...titles, ...fallbackTitles, path, ...pathSegments].filter(Boolean);
    const ok = parsed.categories.every((category) =>
      all.some((candidate) => candidate === category || candidate.includes(category)),
    );
    if (!ok) return false;
  }

  return true;
}

export const SEARCH_OPTIONS = {
  prefix: true,
  // A 0.1 ratio tolerates one edit in words of five or more characters without
  // letting short four-letter terms drift into unrelated matches.
  fuzzy: 0.1,
  combineWith: 'AND' as const,
  boost: { title: 4, tags: 3, category: 2, description: 2, body: 1 },
};

export interface RankedSearchHit {
  score: number;
  document: SearchResult;
}

function byUpdatedDesc(a: SearchResult, b: SearchResult): number {
  return (
    String(b.updated ?? '').localeCompare(String(a.updated ?? '')) ||
    String(a.title ?? '').localeCompare(String(b.title ?? ''), 'en')
  );
}

/**
 * Run a parsed query against the MiniSearch index.
 * Free-text queries use AND semantics with prefix and fuzzy matching; qualifier
 * filters are applied to the stored fields. Filter-only queries (`tag:` /
 * `category:`) match every document accepted by the filter.
 */
export function runLocalSearch(
  index: MiniSearch<SearchDocument>,
  parsed: ParsedQuery,
): SearchResult[] {
  if (!parsed.hasQuery) return [];
  const filter = (result: SearchResult) =>
    matchesQualifiers(result as unknown as QualifierFields, parsed);

  if (!parsed.text) {
    const hits = index.search(MiniSearch.wildcard, { filter });
    return [...hits].sort(byUpdatedDesc);
  }
  const hits = index.search(parsed.text, { ...SEARCH_OPTIONS, filter });
  return [...hits].sort((a, b) => b.score - a.score || byUpdatedDesc(a, b));
}

/** Build the Wikipedia article URL for a direct "search Wikipedia" action. */
export function wikipediaSearchUrl(query: string, language = 'en'): string {
  return `https://${language}.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}&title=Special:Search&fulltext=1`;
}

/** Build the Wikipedia article URL from a search result title. */
export function wikipediaArticleUrl(title: string, language = 'en'): string {
  return `https://${language}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
}

/** Build the MediaWiki API URL for the official search endpoint. */
export function wikipediaApiUrl(query: string, language = 'en', limit = 5): string {
  const params = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srnamespace: '0',
    srlimit: String(limit),
    srprop: 'snippet',
    format: 'json',
    origin: '*',
  });
  return `https://${language}.wikipedia.org/w/api.php?${params.toString()}`;
}
