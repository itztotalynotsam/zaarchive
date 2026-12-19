import type { Archive } from './archive';
import {
  createSearchIndex,
  serializeSearchIndex,
  type SearchDocument,
  type SearchIndexPayload,
} from './search';
import { markdownToPlain } from './text';

/** Flatten the archive into searchable, serializable documents. */
export function buildSearchDocuments(archive: Archive): SearchDocument[] {
  const docs: SearchDocument[] = [];

  for (const article of archive.articles) {
    docs.push({
      id: `article:${article.slug}`,
      kind: 'article',
      title: article.title,
      description: article.description,
      url: article.url,
      rawUrl: article.rawUrl,
      tags: article.tags,
      category: article.categoryLabel,
      categoryTitles: article.categoryTitles,
      categoryPath: article.categoryId,
      categoryUrl: article.categoryUrl,
      typeLabel: article.typeLabel,
      updated: article.updated,
      created: article.created,
      readingMinutes: article.readingMinutes,
      wordCount: article.wordCount,
      featured: article.featured,
      body: markdownToPlain(article.body),
    });
  }

  for (const record of archive.lore) {
    const aliasText = record.aliases.join(' ');
    const timelineText = record.timeline
      .map((item) => `${item.date} ${item.title} ${item.description ?? ''}`)
      .join(' ');
    const relationshipText = record.relationships
      .map((item) => `${item.type} ${item.description ?? ''}`)
      .join(' ');
    docs.push({
      id: `lore:${record.id}`,
      kind: 'lore',
      title: record.title,
      description: record.description,
      url: record.url,
      rawUrl: record.rawUrl,
      tags: record.tags,
      category: `Fictional records / ${record.universeName} / ${record.entityLabel}`,
      categoryTitles: [record.universeName, record.entityLabel, 'Fictional records'],
      categoryPath: `lore/${record.universeId}`,
      categoryUrl: record.universeUrl,
      typeLabel: 'Fictional record',
      entityLabel: record.entityLabel,
      universeName: record.universeName,
      updated: record.updated,
      created: record.created,
      readingMinutes: record.readingMinutes,
      wordCount: record.wordCount,
      featured: false,
      body: `${aliasText} ${markdownToPlain(record.body)} ${timelineText} ${relationshipText}`,
    });
  }

  docs.sort(
    (a, b) =>
      a.kind.localeCompare(b.kind) ||
      a.title.localeCompare(b.title, 'en') ||
      a.id.localeCompare(b.id),
  );
  return docs;
}

export function buildSearchPayload(archive: Archive): SearchIndexPayload {
  const documents = buildSearchDocuments(archive);
  const index = createSearchIndex(documents);
  return serializeSearchIndex(index, archive.stats.builtAt);
}
