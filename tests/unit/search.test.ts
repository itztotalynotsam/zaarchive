import MiniSearch from 'minisearch';
import { describe, expect, it } from 'vitest';
import {
  MINISEARCH_OPTIONS,
  createSearchIndex,
  matchesQualifiers,
  parseSearchQuery,
  runLocalSearch,
  serializeSearchIndex,
  tokenizeSearchText,
  wikipediaApiUrl,
  wikipediaArticleUrl,
  wikipediaSearchUrl,
  type SearchDocument,
} from '../../src/lib/search';

const documents: SearchDocument[] = [
  {
    id: 'article:orange-slovakia',
    kind: 'article',
    title: 'Orange Slovakia',
    description: 'Documentation of the mobile network operator Orange Slovensko in Slovakia.',
    url: '/zaarchive/articles/orange-slovakia/',
    rawUrl: '/zaarchive/articles/orange-slovakia.md',
    tags: ['Telecommunications', 'Slovakia', 'Mobile Networks'],
    category: 'Telecommunications',
    categoryTitles: ['Telecommunications'],
    categoryPath: 'telecommunications',
    categoryUrl: '/zaarchive/categories/telecommunications/',
    typeLabel: 'Documentation',
    updated: '2026-12-18',
    created: '2026-12-01',
    readingMinutes: 4,
    wordCount: 800,
    featured: true,
    body: 'Orange Slovakia operates mobile networks and 5G services across the country.',
  },
  {
    id: 'article:5g-sa',
    kind: 'article',
    title: '5G SA',
    description: 'A technical explainer on 5G Standalone and dedicated 5G core networks.',
    url: '/zaarchive/articles/5g-sa/',
    rawUrl: '/zaarchive/articles/5g-sa.md',
    tags: ['Telecommunications', 'Mobile Networks', '5G'],
    category: 'Telecommunications / Mobile Networks',
    categoryTitles: ['Telecommunications', 'Mobile Networks'],
    categoryPath: 'telecommunications/mobile-networks',
    categoryUrl: '/zaarchive/categories/telecommunications/mobile-networks/',
    typeLabel: 'Article',
    updated: '2026-12-16',
    created: '2026-12-02',
    readingMinutes: 4,
    wordCount: 900,
    featured: false,
    body: 'Standalone architecture uses a new 5G core instead of anchoring to a 4G network.',
  },
  {
    id: 'article:rubber-duck-debugging',
    kind: 'article',
    title: 'Rubber Duck Debugging',
    description: 'A field guide to explaining code to a toy duck.',
    url: '/zaarchive/articles/rubber-duck-debugging/',
    rawUrl: '/zaarchive/articles/rubber-duck-debugging.md',
    tags: ['Funny', 'Software', 'Debugging'],
    category: 'Random',
    categoryTitles: ['Random'],
    categoryPath: 'random',
    categoryUrl: '/zaarchive/categories/random/',
    typeLabel: 'Article',
    updated: '2026-12-12',
    created: '2026-12-03',
    readingMinutes: 3,
    wordCount: 600,
    featured: false,
    body: 'A rubber duck sits on the desk while a programmer explains the bug aloud.',
  },
  {
    id: 'lore:the-halcyon-reach/mara-venn',
    kind: 'lore',
    title: 'Mara Venn',
    description: 'A lantern cartographer of the Halcyon Reach.',
    url: '/zaarchive/lore/the-halcyon-reach/mara-venn/',
    rawUrl: '/zaarchive/lore/the-halcyon-reach/mara-venn.md',
    tags: ['Character', 'Cartography'],
    category: 'Fictional records / The Halcyon Reach / Character',
    categoryTitles: ['The Halcyon Reach', 'Character', 'Fictional records'],
    categoryPath: 'lore/the-halcyon-reach',
    categoryUrl: '/zaarchive/lore/the-halcyon-reach/',
    typeLabel: 'Fictional record',
    entityLabel: 'Character',
    universeName: 'The Halcyon Reach',
    updated: '2026-12-18',
    created: '2026-12-16',
    readingMinutes: 4,
    wordCount: 900,
    featured: false,
    body: 'The Left-Handed Cartographer charts the Glass Tides and keeps night ledgers at Vesper Cay.',
  },
];

function freshIndex() {
  return createSearchIndex(documents);
}

describe('parseSearchQuery', () => {
  it('splits free text from tag and category qualifiers', () => {
    const parsed = parseSearchQuery('orange tag:"Mobile Networks" category:Telecommunications');
    expect(parsed).toEqual({
      text: 'orange',
      tags: ['mobile networks'],
      categories: ['telecommunications'],
      hasQuery: true,
    });
  });

  it('supports single-quoted and bare qualifiers and folds accents', () => {
    const parsed = parseSearchQuery("category:'Atmospheric Science' tag:Funny aurora");
    expect(parsed.categories).toEqual(['atmospheric science']);
    expect(parsed.tags).toEqual(['funny']);
    expect(parsed.text).toBe('aurora');
  });

  it('deduplicates repeated qualifiers and ignores empty ones', () => {
    const parsed = parseSearchQuery('tag:Funny tag:funny tag:"" category:Slovakia');
    expect(parsed.tags).toEqual(['funny']);
    expect(parsed.categories).toEqual(['slovakia']);
    expect(parsed.hasQuery).toBe(true);
  });

  it('treats blank input as no query', () => {
    expect(parseSearchQuery('   ')).toEqual({ text: '', tags: [], categories: [], hasQuery: false });
    expect(parseSearchQuery('').hasQuery).toBe(false);
  });

  it('does not treat mid-word colons as qualifiers', () => {
    const parsed = parseSearchQuery('vertag:foo');
    expect(parsed.tags).toEqual([]);
    expect(parsed.text).toBe('vertag:foo');
  });
});

describe('tokenizeSearchText', () => {
  it('lowercases, accent-folds and keeps alphanumeric terms', () => {
    expect(tokenizeSearchText('Žilina 5G SA — 3GPP RISC-V')).toEqual([
      'zilina',
      '5g',
      'sa',
      '3gpp',
      'risc',
      'v',
    ]);
  });

  it('drops punctuation and whitespace', () => {
    expect(tokenizeSearchText('  Coffee & code: (v2.0)! ')).toEqual(['coffee', 'code', 'v2', '0']);
  });
});

describe('matchesQualifiers', () => {
  it('matches tags and categories case-insensitively with partial terms', () => {
    const doc = documents[1] as unknown as {
      tags: string[];
      categoryTitles: string[];
      categoryPath: string;
    };
    expect(matchesQualifiers(doc, parseSearchQuery('tag:mobile'))).toBe(true);
    expect(matchesQualifiers(doc, parseSearchQuery('tag:"Mobile Networks"'))).toBe(true);
    expect(matchesQualifiers(doc, parseSearchQuery('category:telecommunications'))).toBe(true);
    expect(matchesQualifiers(doc, parseSearchQuery('category:"telecom/mobile"'))).toBe(false);
    expect(matchesQualifiers(doc, parseSearchQuery('category:"mobile networks" tag:5g'))).toBe(true);
    expect(matchesQualifiers(doc, parseSearchQuery('tag:funny'))).toBe(false);
  });

  it('matches stored category paths for nested categories', () => {
    expect(
      matchesQualifiers(
        { categoryTitles: ['Telecommunications', 'Mobile Networks'], categoryPath: 'telecommunications/mobile-networks' },
        parseSearchQuery('category:mobile-networks'),
      ),
    ).toBe(true);
    expect(
      matchesQualifiers(
        { tags: 'Funny, Software', category: 'Random' },
        parseSearchQuery('tag:funny category:random'),
      ),
    ).toBe(true);
  });
});

describe('runLocalSearch', () => {
  it('finds documents by title and body text with AND semantics', () => {
    const index = freshIndex();
    const orange = runLocalSearch(index, parseSearchQuery('orange'));
    expect(orange.map((hit) => hit.id)).toEqual(['article:orange-slovakia']);

    const both = runLocalSearch(index, parseSearchQuery('orange slovakia'));
    expect(both.map((hit) => hit.id)).toEqual(['article:orange-slovakia']);

    const impossible = runLocalSearch(index, parseSearchQuery('orange duck'));
    expect(impossible).toEqual([]);
  });

  it('handles partial prefixes, typos and punctuation', () => {
    const index = freshIndex();
    expect(runLocalSearch(index, parseSearchQuery('auror')).map((hit) => hit.id)).toEqual([]);
    expect(runLocalSearch(index, parseSearchQuery('cartogr')).map((hit) => hit.id)).toEqual([
      'lore:the-halcyon-reach/mara-venn',
    ]);
    // "debuging" is one edit away from "debugging".
    expect(runLocalSearch(index, parseSearchQuery('debuging')).map((hit) => hit.id)).toEqual([
      'article:rubber-duck-debugging',
    ]);
    expect(runLocalSearch(index, parseSearchQuery('risc-v')).map((hit) => hit.id)).toEqual([]);
    expect(runLocalSearch(index, parseSearchQuery('RISK')).length).toBe(0);
  });

  it('filters text queries by tags and categories', () => {
    const index = freshIndex();
    const hits = runLocalSearch(index, parseSearchQuery('mobile tag:slovakia'));
    expect(hits.map((hit) => hit.id)).toEqual(['article:orange-slovakia']);

    const categoryHits = runLocalSearch(index, parseSearchQuery('network category:telecommunications'));
    expect(categoryHits.map((hit) => hit.id).sort()).toEqual(['article:5g-sa', 'article:orange-slovakia']);

    expect(runLocalSearch(index, parseSearchQuery('orange tag:funny'))).toEqual([]);
  });

  it('supports filter-only queries and sorts them by most recently updated', () => {
    const index = freshIndex();
    const telecom = runLocalSearch(index, parseSearchQuery('category:Telecommunications'));
    expect(telecom.map((hit) => hit.id)).toEqual(['article:orange-slovakia', 'article:5g-sa']);

    const funny = runLocalSearch(index, parseSearchQuery('tag:"Funny"'));
    expect(funny.map((hit) => hit.id)).toEqual(['article:rubber-duck-debugging']);

    const lore = runLocalSearch(index, parseSearchQuery('category:"The Halcyon Reach"'));
    expect(lore.map((hit) => hit.id)).toEqual(['lore:the-halcyon-reach/mara-venn']);

    expect(runLocalSearch(index, parseSearchQuery('tag:does-not-exist'))).toEqual([]);
  });

  it('returns nothing for an empty query', () => {
    expect(runLocalSearch(freshIndex(), parseSearchQuery(''))).toEqual([]);
  });

  it('survives a JSON serialization round-trip with the shared options', () => {
    const payload = serializeSearchIndex(freshIndex(), '2026-12-18T00:00:00.000Z');
    const json = JSON.parse(JSON.stringify(payload)) as typeof payload;
    const loaded = MiniSearch.loadJS<SearchDocument>(json.index, MINISEARCH_OPTIONS);
    expect(loaded.documentCount).toBe(documents.length);
    const hits = runLocalSearch(loaded, parseSearchQuery('tag:cartography'));
    expect(hits.map((hit) => hit.id)).toEqual(['lore:the-halcyon-reach/mara-venn']);
    expect(hits[0].title).toBe('Mara Venn');
    expect(hits[0].kind).toBe('lore');
    expect(hits[0].url).toBe('/zaarchive/lore/the-halcyon-reach/mara-venn/');
  });
});

describe('Wikipedia helpers', () => {
  it('builds direct search, article and API URLs', () => {
    expect(wikipediaSearchUrl('Orange Slovakia', 'en')).toBe(
      'https://en.wikipedia.org/w/index.php?search=Orange%20Slovakia&title=Special:Search&fulltext=1',
    );
    expect(wikipediaArticleUrl('Orange Slovensko', 'en')).toBe(
      'https://en.wikipedia.org/wiki/Orange_Slovensko',
    );
    const api = new URL(wikipediaApiUrl('5G', 'en', 5));
    expect(api.origin).toBe('https://en.wikipedia.org');
    expect(api.pathname).toBe('/w/api.php');
    expect(api.searchParams.get('action')).toBe('query');
    expect(api.searchParams.get('list')).toBe('search');
    expect(api.searchParams.get('srsearch')).toBe('5G');
    expect(api.searchParams.get('srlimit')).toBe('5');
    expect(api.searchParams.get('format')).toBe('json');
    expect(api.searchParams.get('origin')).toBe('*');
  });
});
