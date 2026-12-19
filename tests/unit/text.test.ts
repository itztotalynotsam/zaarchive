import { describe, expect, it } from 'vitest';
import {
  escapeXml,
  makeExcerpt,
  markdownToPlain,
  normalizeText,
  readingMinutes,
  wordCount,
} from '../../src/lib/text';
import { articleTypeLabel, entityTypeLabel, ENTITY_TYPE_LABELS, ENTITY_TYPE_ORDER } from '../../src/lib/labels';

describe('normalizeText', () => {
  it('lowercases, folds accents and collapses whitespace', () => {
    expect(normalizeText('  Žilina — Košice\tAurora  ')).toBe('zilina — kosice aurora');
    expect(normalizeText('Café Crème')).toBe('cafe creme');
  });
});

describe('markdownToPlain', () => {
  it('strips Markdown syntax while keeping readable text', () => {
    const markdown = [
      '---',
      'title: Test',
      '---',
      '',
      '# Heading',
      '',
      'A paragraph with **bold**, *italic*, `code`, a [link](/articles/x/) and ![alt text](/img.webp).',
      '',
      '> A quote',
      '',
      '- item one',
      '- item two',
      '',
      '```js',
      'const ignored = true;',
      '```',
      '',
      '| A | B |',
      '| - | - |',
      '| 1 | 2 |',
      '',
      'Visit https://example.org/hidden for more.',
      '',
    ].join('\n');
    const plain = markdownToPlain(markdown);
    expect(plain).toContain('Heading');
    expect(plain).toContain('bold');
    expect(plain).toContain('link');
    expect(plain).toContain('alt text');
    expect(plain).toContain('item one');
    expect(plain).not.toContain('title: Test');
    expect(plain).not.toContain('const ignored');
    expect(plain).not.toContain('https://example.org');
    expect(plain).not.toContain('**');
    expect(plain).not.toContain('#');
  });

  it('returns an empty string for empty input', () => {
    expect(markdownToPlain('')).toBe('');
    expect(markdownToPlain('   ')).toBe('');
  });
});

describe('word counts, reading time and excerpts', () => {
  it('counts words from rendered prose rather than Markdown syntax', () => {
    expect(wordCount('# Title\n\nOne two three **four**.')).toBe(5);
    expect(wordCount('')).toBe(0);
  });

  it('always reports at least one minute for non-empty text', () => {
    expect(readingMinutes('one word')).toBe(1);
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes(Array.from({ length: 840 }, () => 'word').join(' '))).toBe(4);
  });

  it('truncates long text at a word boundary and appends an ellipsis', () => {
    const text = 'word '.repeat(80);
    const excerpt = makeExcerpt(text, 50);
    expect(excerpt.endsWith('…')).toBe(true);
    expect(excerpt.length).toBeLessThanOrEqual(51);
    expect(excerpt).not.toMatch(/ …$/);
    expect(makeExcerpt('Short text.', 50)).toBe('Short text.');
  });
});

describe('escapeXml', () => {
  it('escapes XML-sensitive characters', () => {
    expect(escapeXml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;',
    );
  });
});

describe('labels', () => {
  it('covers every lore entity type with a label and plural', () => {
    for (const type of ENTITY_TYPE_ORDER) {
      expect(ENTITY_TYPE_LABELS[type]).toBeTruthy();
      expect(entityTypeLabel(type)).toBe(ENTITY_TYPE_LABELS[type]);
    }
    expect(articleTypeLabel('documentation')).toBe('Documentation');
    expect(entityTypeLabel('organization')).toBe('Organization');
  });
});
