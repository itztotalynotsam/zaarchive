import type { APIRoute } from 'astro';
import { siteConfig } from '../../site.config.mjs';
import { getArchive } from '../lib/archive';
import { absoluteUrl, blogPath, categoryPath, rawArticleUrl, rawLoreUrl } from '../lib/url';

export const GET: APIRoute = async () => {
  const archive = await getArchive();
  const { stats } = archive;

  const payload = {
    version: 1,
    site: {
      name: siteConfig.name,
      tagline: siteConfig.tagline,
      description: siteConfig.description,
      language: siteConfig.locale,
      url: absoluteUrl('/'),
      llmsTxt: absoluteUrl('/llms.txt'),
      searchIndex: absoluteUrl('/search-index.json'),
      graph: absoluteUrl('/graph.json'),
      sitemap: absoluteUrl('/sitemap.xml'),
    },
    generatedAt: stats.builtAt,
    stats,
    categories: archive.categories.flat.map((node) => ({
      id: node.id,
      title: node.title,
      description: node.description,
      parentId: node.parentId,
      depth: node.depth,
      pathTitles: node.pathTitles,
      glyph: node.glyph,
      featured: node.featured,
      directCount: node.directCount,
      articleCount: node.articleCount,
      url: absoluteUrl(categoryPath(node.id)),
    })),
    articles: archive.articles.map((article) => ({
      slug: article.slug,
      title: article.title,
      description: article.description,
      url: absoluteUrl(article.url),
      rawMarkdownUrl: absoluteUrl(rawArticleUrl(article.slug)),
      category: article.categoryId,
      categoryPath: article.categoryTitles,
      categoryUrl: absoluteUrl(categoryPath(article.categoryId)),
      tags: article.tags,
      type: article.type,
      typeLabel: article.typeLabel,
      created: article.created,
      updated: article.updated,
      readingMinutes: article.readingMinutes,
      wordCount: article.wordCount,
      featured: article.featured,
      related: article.related,
      references: article.references,
    })),
    blog: archive.blog.map((post) => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      url: absoluteUrl(post.url),
      tags: post.tags,
      created: post.created,
      updated: post.updated,
      readingMinutes: post.readingMinutes,
      wordCount: post.wordCount,
      related: post.related,
      references: post.references,
    })),
    lore: archive.lore.map((record) => ({
      id: record.id,
      slug: record.slug,
      title: record.title,
      description: record.description,
      fiction: true,
      universe: record.universeId,
      universeName: record.universeName,
      entityType: record.entityType,
      entityLabel: record.entityLabel,
      aliases: record.aliases,
      url: absoluteUrl(record.url),
      rawMarkdownUrl: absoluteUrl(rawLoreUrl(record.universeId, record.slug)),
      tags: record.tags,
      created: record.created,
      updated: record.updated,
      readingMinutes: record.readingMinutes,
      related: record.related,
      relationships: record.relationships,
      timeline: record.timeline,
      references: record.references,
    })),
    universes: archive.universes.map((universe) => ({
      id: universe.id,
      name: universe.name,
      tagline: universe.tagline,
      description: universe.description,
      fiction: true,
      url: absoluteUrl(universe.url),
      entryCount: universe.entries.length,
      entryIds: universe.entries.map((entry) => entry.id),
    })),
    backlinks: Object.fromEntries(
      [...archive.backlinks.entries()].map(([key, records]) => [
        key,
        records.map((item) => ({ key: item.key, kind: item.kind, title: item.title, url: absoluteUrl(item.url) })),
      ]),
    ),
    lorePathTemplate: absoluteUrl('/lore/{universe}/{slug}/'),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
