import type { APIRoute } from 'astro';
import { siteConfig } from '../../site.config.mjs';
import { getArchive } from '../lib/archive';
import { absoluteUrl, rawArticleUrl, rawLoreUrl } from '../lib/url';

function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export const GET: APIRoute = async () => {
  const archive = await getArchive();
  const { stats } = archive;

  const lines: string[] = [];
  lines.push(`# ${siteConfig.name}`);
  lines.push('');
  lines.push(`> ${siteConfig.tagline}`);
  lines.push('');
  lines.push(siteConfig.description);
  lines.push('');
  lines.push(
    'This file is a compact, human- and machine-readable map of the archive. Every record is also available as raw Markdown, and the archive publishes JSON indexes for programmatic use. Content is original unless a record cites an external source in its references. Fictional records are clearly marked, live under /lore/<universe>/<slug>/, and describe invented worlds rather than real events.',
  );
  lines.push('');
  lines.push('## Machine-readable endpoints');
  lines.push('');
  lines.push(`- [Archive index](${absoluteUrl('/archive-index.json')}): Full metadata for every article, lore record, category and universe, plus links and backlinks.`);
  lines.push(`- [Search index](${absoluteUrl('/search-index.json')}): Serialized MiniSearch index and stored fields used by the local search page.`);
  lines.push(`- [Knowledge graph](${absoluteUrl('/graph.json')}): Nodes and typed edges (internal links, related records, relationships, category membership).`);
  lines.push(`- [Sitemap](${absoluteUrl('/sitemap.xml')}): Canonical URLs for all pages and records.`);
  lines.push(`- [Robots policy](${absoluteUrl('/robots.txt')}): Crawling policy and sitemap location.`);
  lines.push('');
  lines.push('## Archive statistics');
  lines.push('');
  lines.push(`- Articles: ${stats.articles}`);
  lines.push(`- Fictional lore records: ${stats.lore}`);
  lines.push(`- Categories: ${stats.categories} (${stats.topLevelCategories} top-level, nested by path)`);
  lines.push(`- Fictional universes: ${stats.universes}`);
  lines.push(`- Unique tags: ${stats.tags}`);
  lines.push(`- Last content update: ${stats.lastUpdated}`);
  lines.push('');
  lines.push('## Articles');
  lines.push('');
  for (const article of archive.articles) {
    lines.push(
      `- [${oneLine(article.title)}](${absoluteUrl(article.url)}): ${oneLine(article.description)} Category: ${oneLine(article.categoryLabel)}. Updated ${article.updated}. Raw Markdown: ${absoluteUrl(rawArticleUrl(article.slug))}`,
    );
  }
  lines.push('');
  lines.push('## Fictional lore');
  lines.push('');
  lines.push(
    'Everything in this section is fiction. Records are grouped by universe and typed as character, organization, location, event, item, concept, timeline or other.',
  );
  lines.push('');
  for (const universe of archive.universes) {
    lines.push(`### ${oneLine(universe.name)}`);
    lines.push('');
    lines.push(`Universe page: ${absoluteUrl(universe.path)}`);
    lines.push('');
    lines.push(`> ${oneLine(universe.tagline)}`);
    lines.push('');
    lines.push(oneLine(universe.description));
    lines.push('');
    for (const record of universe.entries) {
      lines.push(
        `- [${oneLine(record.title)}](${absoluteUrl(record.url)}): ${oneLine(record.description)} Type: ${record.entityLabel}. Updated ${record.updated}. Raw Markdown: ${absoluteUrl(rawLoreUrl(record.universeId, record.slug))}`,
      );
    }
    lines.push('');
  }
  lines.push('## Categories');
  lines.push('');
  for (const category of archive.categories.flat) {
    const indent = '  '.repeat(category.depth);
    lines.push(
      `${indent}- [${oneLine(category.title)}](${absoluteUrl(`/categories/${category.id}/`)}): ${oneLine(category.description)} (${category.articleCount} ${category.articleCount === 1 ? 'entry' : 'entries'})`,
    );
  }
  lines.push('');
  lines.push('## Key pages');
  lines.push('');
  lines.push(`- [Home](${absoluteUrl('/')}): Archive overview, featured records and search.`);
  lines.push(`- [All articles](${absoluteUrl('/articles/')}): Filterable directory of every article.`);
  lines.push(`- [Category directory](${absoluteUrl('/categories/')}): The full nested category tree.`);
  lines.push(`- [Fictional lore](${absoluteUrl('/lore/')}): Universes, entity types and aggregated timelines.`);
  lines.push(`- [Search](${absoluteUrl('/search/')}): Local-first search with an optional Wikipedia fallback.`);
  lines.push(`- [Contribute](${absoluteUrl('/contribute/')}): How to add articles, categories, universes and lore records.`);
  lines.push('');
  lines.push('## Usage notes');
  lines.push('');
  lines.push('- Canonical URLs are absolute and always include the deployment base path (/zaarchive).');
  lines.push('- Raw Markdown endpoints mirror the page URLs: /articles/<slug>.md and /lore/<universe>/<slug>.md.');
  lines.push('- Internal links inside raw Markdown use base-less archive paths such as /articles/<slug>/; resolve them against the site origin.');
  lines.push('- Real-world topics cite external references where relevant. The archive does not host a Wikipedia mirror; the Wikipedia search fallback runs in the visitor’s browser and is attributed on the search page.');
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
