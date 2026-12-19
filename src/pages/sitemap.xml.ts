import type { APIRoute } from 'astro';
import { getArchive } from '../lib/archive';
import { escapeXml } from '../lib/text';
import {
  absoluteUrl,
  articlePath,
  blogPath,
  categoryPath,
  lorePath,
  loreIndexPath,
  universePath,
} from '../lib/url';

interface Entry {
  path: string;
  lastmod: string;
}

export const GET: APIRoute = async () => {
  const archive = await getArchive();
  const lastUpdated = archive.stats.lastUpdated;
  const entries: Entry[] = [
    { path: '/', lastmod: lastUpdated },
    { path: '/articles/', lastmod: lastUpdated },
    { path: '/blog/', lastmod: lastUpdated },
    { path: '/categories/', lastmod: lastUpdated },
    { path: loreIndexPath(), lastmod: lastUpdated },
    { path: '/contribute/', lastmod: lastUpdated },
    { path: '/search/', lastmod: lastUpdated },
  ];

  for (const category of archive.categories.flat) {
    entries.push({ path: categoryPath(category.id), lastmod: lastUpdated });
  }
  for (const article of archive.articles) {
    entries.push({ path: articlePath(article.slug), lastmod: article.updated });
  }
  for (const post of archive.blog) {
    entries.push({ path: blogPath(post.slug), lastmod: post.updated });
  }
  for (const universe of archive.universes) {
    entries.push({ path: universePath(universe.id), lastmod: lastUpdated });
  }
  for (const record of archive.lore) {
    entries.push({ path: lorePath(record.universeId, record.slug), lastmod: record.updated });
  }

  const seen = new Set<string>();
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const entry of entries) {
    const loc = absoluteUrl(entry.path);
    if (seen.has(loc)) continue;
    seen.add(loc);
    lines.push(
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`,
      '  </url>',
    );
  }
  lines.push('</urlset>', '');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
