import { describe, expect, it } from 'vitest';
import { normalizeBase, remarkArchiveLinks, rewriteMarkdownUrl } from '../../src/lib/markdown/links.mjs';
import { rehypeArchiveEnhance } from '../../src/lib/markdown/enhance.mjs';
import { extractMarkdownLinks, graphKey, parseInternalUrl } from '../../src/lib/graph';

describe('rewriteMarkdownUrl', () => {
  it('prefixes root-relative paths with the base exactly once', () => {
    expect(rewriteMarkdownUrl('/articles/5g-sa/', '/zaarchive')).toBe('/zaarchive/articles/5g-sa/');
    expect(rewriteMarkdownUrl('/zaarchive/articles/5g-sa/', '/zaarchive')).toBe('/zaarchive/articles/5g-sa/');
    expect(rewriteMarkdownUrl('/zaarchive', '/zaarchive')).toBe('/zaarchive');
  });

  it('leaves external, protocol-relative, hash, query, relative and mail links alone', () => {
    for (const url of [
      'https://example.org/a',
      'http://example.org/a',
      '//cdn.example.org/a',
      '#section',
      '?q=1',
      'relative/path/',
      'mailto:someone@example.org',
    ]) {
      expect(rewriteMarkdownUrl(url, '/zaarchive')).toBe(url);
    }
  });

  it('is a no-op without a base', () => {
    expect(rewriteMarkdownUrl('/articles/5g-sa/', '')).toBe('/articles/5g-sa/');
    expect(rewriteMarkdownUrl('/articles/5g-sa/', '/')).toBe('/articles/5g-sa/');
  });

  it('normalizes base spellings', () => {
    expect(normalizeBase('/zaarchive/')).toBe('/zaarchive');
    expect(normalizeBase('zaarchive')).toBe('/zaarchive');
    expect(normalizeBase('/')).toBe('');
    expect(normalizeBase('')).toBe('');
  });
});

describe('remarkArchiveLinks', () => {
  it('rewrites link and definition nodes throughout the tree', () => {
    const tree = {
      type: 'root',
      children: [
        { type: 'link', url: '/articles/5g-sa/', children: [] },
        {
          type: 'paragraph',
          children: [
            { type: 'link', url: '/lore/the-halcyon-reach/mara-venn/', children: [] },
            { type: 'link', url: 'https://example.org/', children: [] },
          ],
        },
        { type: 'definition', url: '/categories/random/', children: [] },
      ],
    };
    remarkArchiveLinks({ base: '/zaarchive' })(tree);
    expect(tree.children[0].url).toBe('/zaarchive/articles/5g-sa/');
    expect(tree.children[1].children[0].url).toBe('/zaarchive/lore/the-halcyon-reach/mara-venn/');
    expect(tree.children[1].children[1].url).toBe('https://example.org/');
    expect(tree.children[2].url).toBe('/zaarchive/categories/random/');
  });
});

function element(tagName: string, properties: Record<string, unknown> = {}, children: unknown[] = []) {
  return { type: 'element', tagName, properties, children };
}

describe('rehypeArchiveEnhance', () => {
  const run = (tree: unknown) =>
    rehypeArchiveEnhance({ origin: 'https://itztotalynotsam.github.io/zaarchive', base: '/zaarchive' })(tree);

  it('marks external links safe and opens them in a new tab', () => {
    const link = element('a', { href: 'https://example.org/read' }, [{ type: 'text', value: 'Read' }]);
    const tree = { type: 'root', children: [element('p', {}, [link])] };
    run(tree);
    expect(link.properties.target).toBe('_blank');
    expect(link.properties.rel).toBe('noopener noreferrer');
    expect(link.properties.className).toContain('external-link');
  });

  it('keeps archive links in the same tab and normalizes the base', () => {
    const internal = element('a', { href: '/articles/5g-sa/' }, []);
    const alreadyBased = element('a', { href: '/zaarchive/lore/' }, []);
    const absoluteOwn = element('a', { href: 'https://itztotalynotsam.github.io/zaarchive/articles/5g-sa/' }, []);
    run({ type: 'root', children: [element('p', {}, [internal, alreadyBased, absoluteOwn])] });
    expect(internal.properties.href).toBe('/zaarchive/articles/5g-sa/');
    expect(internal.properties.className).toContain('internal-link');
    expect(internal.properties.target).toBeUndefined();
    expect(alreadyBased.properties.href).toBe('/zaarchive/lore/');
    expect(absoluteOwn.properties.target).toBeUndefined();
  });

  it('wraps tables in a keyboard-focusable scroll region', () => {
    const table = element('table', {}, [
      element('thead', {}, [element('tr', {}, [element('th', {}, [{ type: 'text', value: 'Aspect' }])])]),
    ]);
    const tree = { type: 'root', children: [element('div', {}, [table])] };
    run(tree);
    const wrapper = tree.children[0].children[0] as ReturnType<typeof element>;
    expect(wrapper.tagName).toBe('div');
    expect(wrapper.properties.className).toContain('table-scroll');
    expect(wrapper.properties.tabIndex).toBe(0);
    expect(wrapper.properties.role).toBe('region');
    expect(wrapper.children[0]).toBe(table);
  });

  it('converts an image paragraph with a title into a figure with caption', () => {
    const image = element('img', { src: '/zaarchive/_astro/x.webp', alt: 'A diagram', title: 'Figure 1. Caption.' });
    const paragraph = element('p', {}, [image]);
    const tree = { type: 'root', children: [paragraph] };
    run(tree);
    expect(paragraph.tagName).toBe('figure');
    expect(paragraph.properties.className).toContain('prose-figure');
    expect(image.properties.title).toBeUndefined();
    expect(image.properties.loading).toBe('lazy');
    expect(image.properties.decoding).toBe('async');
    expect(paragraph.children[1]).toMatchObject({
      tagName: 'figcaption',
      children: [{ type: 'text', value: 'Figure 1. Caption.' }],
    });
  });

  it('tolerates a bare image paragraph without a title', () => {
    const image = element('img', { src: '/x.webp', alt: '' });
    const paragraph = element('p', {}, [image]);
    run({ type: 'root', children: [paragraph] });
    expect(paragraph.tagName).toBe('p');
    expect(paragraph.properties.className).toContain('prose-image');
    expect(image.properties.loading).toBe('lazy');
  });
});

describe('parseInternalUrl', () => {
  it('resolves article, lore, universe, category and static routes', () => {
    expect(parseInternalUrl('/articles/5g-sa/', '/zaarchive')).toEqual({ type: 'article', slug: '5g-sa' });
    expect(parseInternalUrl('/zaarchive/articles/5g-sa', '/zaarchive')).toEqual({ type: 'article', slug: '5g-sa' });
    expect(parseInternalUrl('/lore/the-halcyon-reach/mara-venn/', '/zaarchive')).toEqual({
      type: 'lore',
      universe: 'the-halcyon-reach',
      slug: 'mara-venn',
    });
    expect(parseInternalUrl('/lore/the-halcyon-reach/#top', '/zaarchive')).toEqual({
      type: 'universe',
      universe: 'the-halcyon-reach',
    });
    expect(parseInternalUrl('/categories/telecommunications/mobile-networks/', '/zaarchive')).toEqual({
      type: 'category',
      id: 'telecommunications/mobile-networks',
    });
    expect(parseInternalUrl('/search/?q=5g', '/zaarchive')).toEqual({ type: 'route', path: '/search' });
  });

  it('returns null for non-archive URLs', () => {
    expect(parseInternalUrl('https://example.org/articles/5g-sa/', '/zaarchive')).toBeNull();
    expect(parseInternalUrl('//example.org/x', '/zaarchive')).toBeNull();
    expect(parseInternalUrl('#section', '/zaarchive')).toBeNull();
    expect(parseInternalUrl('', '/zaarchive')).toBeNull();
  });

  it('builds stable graph keys', () => {
    expect(graphKey('article', '5g-sa')).toBe('article:5g-sa');
    expect(graphKey('lore', 'the-halcyon-reach/mara-venn')).toBe('lore:the-halcyon-reach/mara-venn');
  });
});

describe('extractMarkdownLinks', () => {
  it('collects unique root-relative Markdown links and ignores external ones', () => {
    const markdown = [
      'See [5G](/articles/5g-sa/) and [again](/articles/5g-sa/).',
      'Also [Mara](/lore/the-halcyon-reach/mara-venn/) and [external](https://example.org/x).',
      'Reference style [category][cat] and inline code `[ignored](/articles/nope/)`.',
      '',
      '```md',
      '[also ignored](/articles/not-real/)',
      '```',
      '',
      '![image](/assets/pic.webp)',
      '',
      '[cat]: /categories/random/',
    ].join('\n');
    expect(extractMarkdownLinks(markdown)).toEqual([
      '/articles/5g-sa/',
      '/lore/the-halcyon-reach/mara-venn/',
      '/categories/random/',
    ]);
  });

  it('supports optional titles and angle-bracket destinations', () => {
    const markdown = [
      '[a](/articles/one/ "Title")',
      "[b](</articles/two/> 'Title')",
      '[c](/articles/three/)',
    ].join('\n');
    expect(extractMarkdownLinks(markdown)).toEqual(['/articles/one/', '/articles/two/', '/articles/three/']);
  });

  it('returns an empty array for empty input', () => {
    expect(extractMarkdownLinks('')).toEqual([]);
  });
});
