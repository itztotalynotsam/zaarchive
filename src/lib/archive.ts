import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { parse as parseYaml } from 'yaml';
import {
  buildCategoryTree,
  compareByOrder,
  rankPopularCategories,
  type CategoryNode,
  type CategoryTree,
} from './categories';
import {
  extractMarkdownLinks,
  graphKey,
  parseInternalUrl,
  type GraphData,
  type GraphEdge,
  type GraphNode,
  type NodeKind,
} from './graph';
import {
  ENTITY_TYPE_ORDER,
  ENTITY_TYPE_PLURALS,
  articleTypeLabel,
  entityTypeLabel,
} from './labels';
import {
  categoryManifestSchema,
  universeManifestSchema,
  type LoreEntityType,
} from './schemas';
import { makeExcerpt, readingMinutes, wordCount } from './text';
import {
  BASE_PATH,
  articleUrl,
  blogUrl,
  categoryUrl,
  loreUrl,
  rawArticleUrl,
  rawBlogUrl,
  rawLoreUrl,
  universePath,
  withBase,
} from './url';

type ArticleEntry = CollectionEntry<'articles'>;
type BlogEntry = CollectionEntry<'blog'>;
type LoreEntry = CollectionEntry<'lore'>;
export type ArticleData = ArticleEntry['data'];
export type BlogData = BlogEntry['data'];
export type LoreData = LoreEntry['data'];
export type Reference = ArticleData['references'][number];
export type Infobox = NonNullable<ArticleData['infobox']>;
export type Relationship = LoreData['relationships'][number];
export type TimelineEntry = LoreData['timeline'][number];

export interface ArchiveArticle extends Omit<ArticleData, 'category'> {
  kind: 'article';
  slug: string;
  id: string;
  url: string;
  rawUrl: string;
  categoryId: string;
  category: CategoryNode;
  categoryTitles: string[];
  categoryLabel: string;
  categoryUrl: string;
  typeLabel: string;
  body: string;
  excerpt: string;
  wordCount: number;
  readingMinutes: number;
  filePath: string | null;
  entry: ArticleEntry;
}

export interface ArchiveLore extends Omit<LoreData, 'universe' | 'entityType'> {
  kind: 'lore';
  id: string;
  slug: string;
  universeId: string;
  universeName: string;
  universeUrl: string;
  entityType: LoreEntityType;
  entityLabel: string;
  entityPlural: string;
  url: string;
  rawUrl: string;
  rawPath: string;
  body: string;
  excerpt: string;
  wordCount: number;
  readingMinutes: number;
  filePath: string | null;
  entry: LoreEntry;
}

export interface ArchiveBlog extends Omit<BlogData, never> {
  kind: 'blog';
  slug: string;
  id: string;
  url: string;
  body: string;
  excerpt: string;
  wordCount: number;
  readingMinutes: number;
  filePath: string | null;
  entry: BlogEntry;
}

export interface ArchiveUniverse {
  id: string;
  name: string;
  tagline: string;
  description: string;
  glyph: string;
  order: number;
  image?: string;
  imageAlt?: string;
  caption?: string;
  url: string;
  path: string;
  entries: ArchiveLore[];
}

export interface LinkedRecord {
  key: string;
  kind: 'article' | 'blog' | 'lore';
  title: string;
  url: string;
  description: string;
  categoryLabel?: string;
  entityLabel?: string;
}

export interface ArchiveStats {
  articles: number;
  blog: number;
  lore: number;
  entries: number;
  categories: number;
  topLevelCategories: number;
  universes: number;
  tags: number;
  documentation: number;
  lastUpdated: string;
  builtAt: string;
}

export interface Archive {
  articles: ArchiveArticle[];
  articlesBySlug: Map<string, ArchiveArticle>;
  blog: ArchiveBlog[];
  blogBySlug: Map<string, ArchiveBlog>;
  lore: ArchiveLore[];
  loreByKey: Map<string, ArchiveLore>;
  universes: ArchiveUniverse[];
  universesById: Map<string, ArchiveUniverse>;
  categories: CategoryTree;
  graph: GraphData;
  backlinks: Map<string, LinkedRecord[]>;
  stats: ArchiveStats;
  featured: ArchiveArticle[];
  recentlyAdded: ArchiveArticle[];
  recentlyUpdatedDocs: ArchiveArticle[];
  popularCategories: CategoryNode[];
}

const STATIC_ROUTES = new Set([
  '/',
  '/articles',
  '/blog',
  '/categories',
  '/lore',
  '/search',
  '/contribute',
]);

function contentError(message: string): never {
  throw new Error(`[ZAARCHIVE content] ${message}`);
}

function walkFiles(dir: string, extensionPattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  const walk = (current: string) => {
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && extensionPattern.test(entry.name)) results.push(full);
    }
  };
  walk(dir);
  return results.sort((a, b) => a.localeCompare(b));
}

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join('/');
}

function describeIssues(issues: { path: PropertyKey[]; message: string }[]): string {
  return issues
    .map((issue) => `${issue.path.length ? issue.path.join('.') : '(root)'}: ${issue.message}`)
    .join('; ');
}

function loadCategoryManifests(root: string) {
  const dir = path.join(root, 'src/content/categories');
  const manifests = walkFiles(dir, /\.ya?ml$/i).map((file) => {
    const relative = toPosix(path.relative(dir, file)).replace(/\.ya?ml$/i, '');
    let raw: unknown;
    try {
      raw = parseYaml(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      contentError(`Could not parse category manifest ${relative}.yaml: ${(error as Error).message}`);
    }
    const parsed = categoryManifestSchema.safeParse(raw);
    if (!parsed.success) {
      contentError(
        `Invalid category manifest ${relative}.yaml — ${describeIssues(parsed.error.issues)}`,
      );
    }
    return { id: relative, ...parsed.data };
  });
  return manifests;
}

function loadUniverseManifests(root: string) {
  const dir = path.join(root, 'src/content/universes');
  const manifests = walkFiles(dir, /\.ya?ml$/i).map((file) => {
    const filenameId = path.basename(file).replace(/\.ya?ml$/i, '');
    let raw: unknown;
    try {
      raw = parseYaml(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      contentError(`Could not parse universe manifest ${filenameId}.yaml: ${(error as Error).message}`);
    }
    const parsed = universeManifestSchema.safeParse(raw);
    if (!parsed.success) {
      contentError(
        `Invalid universe manifest ${filenameId}.yaml — ${describeIssues(parsed.error.issues)}`,
      );
    }
    if (parsed.data.id !== filenameId) {
      contentError(
        `Universe manifest src/content/universes/${filenameId}.yaml declares id "${parsed.data.id}". The filename and id must match.`,
      );
    }
    checkImage(`Universe manifest "${filenameId}.yaml"`, parsed.data.image, root);
    return parsed.data;
  });
  manifests.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'en'));
  const seen = new Set<string>();
  for (const manifest of manifests) {
    if (seen.has(manifest.id)) contentError(`Duplicate universe ID "${manifest.id}".`);
    seen.add(manifest.id);
  }
  return manifests;
}

function checkDateOrder(label: string, created: string, updated: string) {
  if (updated < created) {
    contentError(`${label} has an "updated" date (${updated}) before its "created" date (${created}).`);
  }
}

function checkImage(label: string, filename: string | undefined, root: string) {
  if (!filename) return;
  const imagePath = path.join(root, 'src/assets/images', filename);
  if (!fs.existsSync(imagePath)) {
    contentError(`${label} references missing infobox image "${filename}" (expected at src/assets/images/${filename}).`);
  }
}

function countUniqueTags(
  articles: ArchiveArticle[],
  blogPosts: ArchiveBlog[],
  lore: ArchiveLore[],
): number {
  const tags = new Set<string>();
  for (const item of [...articles, ...blogPosts, ...lore]) {
    for (const tag of item.tags) tags.add(tag.toLowerCase());
  }
  return tags.size;
}

export function safeDecodeSlug(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Read and validate the entire published archive from content collections and
 * category/universe manifests. Everything else in the site derives from this.
 */
export async function getArchive(
  options: { includeDrafts?: boolean } = {},
): Promise<Archive> {
  const root = process.cwd();
  const includeDrafts = options.includeDrafts ?? Boolean(import.meta.env?.DEV);

  const [articleEntriesRaw, blogEntriesRaw, loreEntriesRaw] = await Promise.all([
    getCollection('articles'),
    getCollection('blog'),
    getCollection('lore'),
  ]);

  const categoryManifests = loadCategoryManifests(root);
  const universeManifests = loadUniverseManifests(root);

  const articleEntries = articleEntriesRaw
    .filter((entry) => includeDrafts || !entry.data.draft)
    .sort((a, b) => a.id.localeCompare(b.id));
  const blogEntries = blogEntriesRaw
    .filter((entry) => includeDrafts || !entry.data.draft)
    .sort((a, b) => a.id.localeCompare(b.id));
  const loreEntries = loreEntriesRaw
    .filter((entry) => includeDrafts || !entry.data.draft)
    .sort((a, b) => a.id.localeCompare(b.id));

  const articleSlugs = new Set<string>();
  for (const entry of articleEntries) {
    if (articleSlugs.has(entry.id)) {
      contentError(`Duplicate article slug "${entry.id}". Article filenames must be unique across the collection.`);
    }
    articleSlugs.add(entry.id);
  }

  const categoryTree = buildCategoryTree(
    categoryManifests,
    articleEntries.map((entry) => entry.data.category),
  );

  // --- Articles -----------------------------------------------------------
  const articles: ArchiveArticle[] = articleEntries.map((entry) => {
    const data = entry.data;
    const label = `Article "${entry.id}" (${entry.filePath ?? 'unknown file'})`;
    checkDateOrder(label, data.created, data.updated);
    checkImage(label, data.infobox?.image, root);
    const body = entry.body ?? '';
    const category = categoryTree.byId.get(data.category)!;

    return {
      ...data,
      kind: 'article',
      slug: entry.id,
      id: entry.id,
      url: articleUrl(entry.id),
      rawUrl: rawArticleUrl(entry.id),
      categoryId: category.id,
      category,
      categoryTitles: category.pathTitles,
      categoryLabel: category.pathTitles.join(' / '),
      categoryUrl: categoryUrl(category.id),
      typeLabel: articleTypeLabel(data.type),
      body,
      excerpt: makeExcerpt(body),
      wordCount: wordCount(body),
      readingMinutes: readingMinutes(body),
      filePath: entry.filePath ?? null,
      entry,
    };
  });
  articles.sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'en'));

  const articlesBySlug = new Map(articles.map((article) => [article.slug, article]));

  // --- Blog posts -----------------------------------------------------------
  const blogPosts = blogEntries.map((entry): ArchiveBlog => {
    const data = entry.data;
    const label = `Blog post "${entry.id}" (${entry.filePath ?? 'unknown file'})`;
    checkDateOrder(label, data.created, data.updated);
    const body = entry.body ?? '';

    return {
      ...data,
      kind: 'blog',
      slug: entry.id,
      id: entry.id,
      url: blogUrl(entry.id),
      body,
      excerpt: makeExcerpt(body),
      wordCount: wordCount(body),
      readingMinutes: readingMinutes(body),
      filePath: entry.filePath ?? null,
      entry,
    };
  });
  blogPosts.sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'en'));

  const blogBySlug = new Map(blogPosts.map((post) => [post.slug, post]));

  for (const post of blogPosts) {
    for (const relatedSlug of post.related) {
      if (relatedSlug === post.slug) {
        contentError(`Blog post "${post.slug}" lists itself in "related".`);
      }
      if (!blogBySlug.has(relatedSlug) && !articlesBySlug.has(relatedSlug)) {
        contentError(
          `Blog post "${post.slug}" has related entry "${relatedSlug}", which does not exist as a published blog post or article.`,
        );
      }
    }
  }

  for (const article of articles) {
    for (const relatedSlug of article.related) {
      if (relatedSlug === article.slug) {
        contentError(`Article "${article.slug}" lists itself in "related".`);
      }
      if (!articlesBySlug.has(relatedSlug)) {
        contentError(
          `Article "${article.slug}" has related entry "${relatedSlug}", which does not exist as a published article.`,
        );
      }
    }
  }

  // --- Universes and lore -------------------------------------------------
  const universeOrder = new Map(universeManifests.map((universe, index) => [universe.id, index]));
  const loreByKey = new Map<string, ArchiveLore>();
  const pendingLore: ArchiveLore[] = [];

  for (const entry of loreEntries) {
    const segments = entry.id.split('/');
    if (segments.length !== 2 || !segments[0] || !segments[1]) {
      contentError(
        `Lore entry "${entry.id}" must live at src/content/lore/<universe>/<slug>.md (for example src/content/lore/the-halcyon-reach/mara-venn.md).`,
      );
    }
    const [folderUniverse, slug] = segments;
    const data = entry.data;
    const label = `Lore entry "${entry.id}" (${entry.filePath ?? 'unknown file'})`;
    if (data.universe !== folderUniverse) {
      contentError(
        `${label} declares universe "${data.universe}" but its folder is "${folderUniverse}". Keep the frontmatter universe and directory in sync.`,
      );
    }
    const universe = universeManifests.find((item) => item.id === data.universe);
    if (!universe) {
      contentError(
        `${label} belongs to unknown universe "${data.universe}". Add src/content/universes/${data.universe}.yaml first.`,
      );
    }
    checkDateOrder(label, data.created, data.updated);
    checkImage(label, data.infobox?.image, root);
    const body = entry.body ?? '';
    const key = `${data.universe}/${slug}`;
    const record: ArchiveLore = {
      ...data,
      kind: 'lore',
      id: key,
      slug,
      universeId: universe.id,
      universeName: universe.name,
      universeUrl: withBase(universePath(universe.id)),
      entityType: data.entityType,
      entityLabel: entityTypeLabel(data.entityType),
      entityPlural: ENTITY_TYPE_PLURALS[data.entityType],
      url: loreUrl(universe.id, slug),
      rawUrl: rawLoreUrl(universe.id, slug),
      rawPath: withBase(`/lore/${universe.id}/${slug}.md`),
      body,
      excerpt: makeExcerpt(body),
      wordCount: wordCount(body),
      readingMinutes: readingMinutes(body),
      filePath: entry.filePath ?? null,
      entry,
    };
    if (loreByKey.has(key)) contentError(`Duplicate lore ID "${key}".`);
    loreByKey.set(key, record);
    pendingLore.push(record);
  }

  for (const record of pendingLore) {
    const label = `Lore entry "${record.id}"`;
    for (const relatedSlug of record.related) {
      if (relatedSlug === record.slug) contentError(`${label} lists itself in "related".`);
      if (!loreByKey.has(`${record.universeId}/${relatedSlug}`)) {
        contentError(
          `${label} has related entry "${relatedSlug}", which does not exist in universe "${record.universeId}".`,
        );
      }
    }
    for (const relationship of record.relationships) {
      if (relationship.target === record.slug) {
        contentError(`${label} has a relationship pointing to itself.`);
      }
      if (!loreByKey.has(`${record.universeId}/${relationship.target}`)) {
        contentError(
          `${label} has a relationship targeting "${relationship.target}", which does not exist in universe "${record.universeId}".`,
        );
      }
    }
    for (const timelineEntry of record.timeline) {
      if (timelineEntry.entry && !loreByKey.has(`${record.universeId}/${timelineEntry.entry}`)) {
        contentError(
          `${label} timeline item "${timelineEntry.title}" references missing entry "${timelineEntry.entry}" in universe "${record.universeId}".`,
        );
      }
    }
  }

  const lore = [...pendingLore].sort((a, b) => {
    const universeDiff = (universeOrder.get(a.universeId) ?? 0) - (universeOrder.get(b.universeId) ?? 0);
    if (universeDiff !== 0) return universeDiff;
    const typeDiff =
      ENTITY_TYPE_ORDER.indexOf(a.entityType) - ENTITY_TYPE_ORDER.indexOf(b.entityType);
    if (typeDiff !== 0) return typeDiff;
    return a.title.localeCompare(b.title, 'en');
  });

  const universes: ArchiveUniverse[] = universeManifests.map((manifest) => ({
    ...manifest,
    url: withBase(universePath(manifest.id)),
    path: universePath(manifest.id),
    entries: lore.filter((record) => record.universeId === manifest.id),
  }));
  const universesById = new Map(universes.map((universe) => [universe.id, universe]));

  // --- Links, backlinks and graph ----------------------------------------
  const nodes: GraphNode[] = [];
  const nodeIds = new Set<string>();
  const edges = new Map<string, GraphEdge>();
  const backlinks = new Map<string, LinkedRecord[]>();

  const addNode = (node: GraphNode) => {
    if (!nodeIds.has(node.id)) {
      nodeIds.add(node.id);
      nodes.push(node);
    }
  };
  const addEdge = (edge: GraphEdge) => {
    const id = `${edge.source}|${edge.target}|${edge.type}|${edge.label ?? ''}`;
    const existing = edges.get(id);
    if (existing) existing.occurrences = (existing.occurrences ?? 1) + (edge.occurrences ?? 1);
    else edges.set(id, { ...edge, occurrences: edge.occurrences ?? 1 });
  };

  for (const category of categoryTree.flat) {
    addNode({
      id: `category:${category.id}`,
      kind: 'category',
      title: category.title,
      url: categoryUrl(category.id),
    });
  }
  for (const article of articles) {
    addNode({
      id: graphKey('article', article.slug),
      kind: 'article',
      title: article.title,
      url: article.url,
      categoryId: article.categoryId,
      tags: article.tags,
    });
  }
  for (const post of blogPosts) {
    addNode({
      id: graphKey('blog', post.slug),
      kind: 'blog',
      title: post.title,
      url: post.url,
      tags: post.tags,
    });
  }
  for (const record of lore) {
    addNode({
      id: graphKey('lore', record.id),
      kind: 'lore',
      title: record.title,
      url: record.url,
      universe: record.universeId,
      entityType: record.entityType,
      tags: record.tags,
    });
  }

  const articleRefs = new Map<string, LinkedRecord>(
    articles.map((article) => [
      graphKey('article', article.slug),
      {
        key: graphKey('article', article.slug),
        kind: 'article',
        title: article.title,
        url: article.url,
        description: article.description,
        categoryLabel: article.categoryLabel,
      },
    ]),
  );
  const blogRefs = new Map<string, LinkedRecord>(
    blogPosts.map((post) => [
      graphKey('blog', post.slug),
      {
        key: graphKey('blog', post.slug),
        kind: 'blog',
        title: post.title,
        url: post.url,
        description: post.description,
      },
    ]),
  );
  const loreRefs = new Map<string, LinkedRecord>(
    lore.map((record) => [
      graphKey('lore', record.id),
      {
        key: graphKey('lore', record.id),
        kind: 'lore',
        title: record.title,
        url: record.url,
        description: record.description,
        entityLabel: record.entityLabel,
      },
    ]),
  );

  const validateAndCollectLinks = (
    sourceKey: string,
    body: string,
    sourceLabel: string,
  ) => {
    for (const rawUrl of extractMarkdownLinks(body)) {
      const target = parseInternalUrl(rawUrl, BASE_PATH);
      if (!target) continue;
      if (target.type === 'article') {
        const targetKey = graphKey('article', target.slug);
        if (!articleRefs.has(targetKey)) {
          contentError(`${sourceLabel} links to missing article "${target.slug}" (${rawUrl}).`);
        }
        addEdge({ source: sourceKey, target: targetKey, type: 'internal-link', occurrences: 1 });
        const existing = backlinks.get(targetKey) ?? [];
        if (!existing.some((item) => item.key === sourceKey)) existing.push(recordSource(sourceKey));
        backlinks.set(targetKey, existing);
      } else if (target.type === 'lore') {
        const key = `${target.universe}/${target.slug}`;
        const targetKey = graphKey('lore', key);
        if (!loreRefs.has(targetKey)) {
          contentError(`${sourceLabel} links to missing lore entry "${key}" (${rawUrl}).`);
        }
        addEdge({ source: sourceKey, target: targetKey, type: 'internal-link', occurrences: 1 });
        const existing = backlinks.get(targetKey) ?? [];
        if (!existing.some((item) => item.key === sourceKey)) existing.push(recordSource(sourceKey));
        backlinks.set(targetKey, existing);
      } else if (target.type === 'blog') {
        const targetKey = graphKey('blog', target.slug);
        if (!blogRefs.has(targetKey)) {
          contentError(`${sourceLabel} links to missing blog post "${target.slug}" (${rawUrl}).`);
        }
        addEdge({ source: sourceKey, target: targetKey, type: 'internal-link', occurrences: 1 });
        const existing = backlinks.get(targetKey) ?? [];
        if (!existing.some((item) => item.key === sourceKey)) existing.push(recordSource(sourceKey));
        backlinks.set(targetKey, existing);
      } else if (target.type === 'universe') {
        if (!universesById.has(target.universe)) {
          contentError(`${sourceLabel} links to missing universe "${target.universe}" (${rawUrl}).`);
        }
      } else if (target.type === 'category') {
        if (!categoryTree.byId.has(target.id)) {
          contentError(`${sourceLabel} links to missing category "${target.id}" (${rawUrl}).`);
        }
      } else if (!STATIC_ROUTES.has(target.path)) {
        contentError(
          `${sourceLabel} links to unrecognized internal route "${target.path}" (${rawUrl}).`,
        );
      }
    }
  };

  // The sources need to be resolvable while validating their own links.
  const articleSourceLookup = new Map<string, LinkedRecord>();
  const blogSourceLookup = new Map<string, LinkedRecord>();
  const loreSourceLookup = new Map<string, LinkedRecord>();
  for (const article of articles) {
    articleSourceLookup.set(graphKey('article', article.slug), articleRefs.get(graphKey('article', article.slug))!);
  }
  for (const post of blogPosts) {
    blogSourceLookup.set(graphKey('blog', post.slug), blogRefs.get(graphKey('blog', post.slug))!);
  }
  for (const record of lore) {
    loreSourceLookup.set(graphKey('lore', record.id), loreRefs.get(graphKey('lore', record.id))!);
  }
  function recordSource(sourceKey: string): LinkedRecord {
    const found =
      articleSourceLookup.get(sourceKey) ?? blogSourceLookup.get(sourceKey) ?? loreSourceLookup.get(sourceKey);
    if (!found) throw new Error(`Unknown graph source ${sourceKey}`);
    return found;
  }

  for (const article of articles) {
    const sourceKey = graphKey('article', article.slug);
    addEdge({
      source: sourceKey,
      target: `category:${article.categoryId}`,
      type: 'category-membership',
      occurrences: 1,
    });
    for (const relatedSlug of article.related) {
      addEdge({
        source: sourceKey,
        target: graphKey('article', relatedSlug),
        type: 'related',
        occurrences: 1,
      });
    }
    validateAndCollectLinks(sourceKey, article.body, `Article "${article.slug}"`);
  }

  for (const post of blogPosts) {
    const sourceKey = graphKey('blog', post.slug);
    for (const relatedSlug of post.related) {
      addEdge({
        source: sourceKey,
        target: graphKey('blog', relatedSlug),
        type: 'related',
        occurrences: 1,
      });
    }
    validateAndCollectLinks(sourceKey, post.body, `Blog post "${post.slug}"`);
  }

  for (const record of lore) {
    const sourceKey = graphKey('lore', record.id);
    for (const relatedSlug of record.related) {
      addEdge({
        source: sourceKey,
        target: graphKey('lore', `${record.universeId}/${relatedSlug}`),
        type: 'related',
        occurrences: 1,
      });
    }
    for (const relationship of record.relationships) {
      addEdge({
        source: sourceKey,
        target: graphKey('lore', `${record.universeId}/${relationship.target}`),
        type: 'relationship',
        label: relationship.type,
        occurrences: 1,
      });
    }
    validateAndCollectLinks(sourceKey, record.body, `Lore entry "${record.id}"`);
  }

  for (const [key, records] of backlinks) {
    records.sort((a, b) => a.title.localeCompare(b.title, 'en'));
    backlinks.set(key, records);
  }

  const builtAt = new Date().toISOString();
  const allContent = [...articles, ...blogPosts, ...lore];
  const lastUpdated = allContent
    .map((item) => item.updated)
    .sort((a, b) => b.localeCompare(a))
    .at(0) ?? builtAt.slice(0, 10);

  const stats: ArchiveStats = {
    articles: articles.length,
    blog: blogPosts.length,
    lore: lore.length,
    entries: allContent.length,
    categories: categoryTree.flat.length,
    topLevelCategories: categoryTree.roots.length,
    universes: universes.length,
    tags: countUniqueTags(articles, blogPosts, lore),
    documentation: articles.filter((article) => article.type === 'documentation').length,
    lastUpdated,
    builtAt,
  };

  const featured = articles
    .filter((article) => article.featured)
    .sort(
      (a, b) =>
        (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999) ||
        b.updated.localeCompare(a.updated) ||
        a.title.localeCompare(b.title, 'en'),
    );

  const recentlyAdded = [...articles]
    .sort((a, b) => b.created.localeCompare(a.created) || a.title.localeCompare(b.title, 'en'))
    .slice(0, 5);

  const recentlyUpdatedDocs = articles
    .filter((article) => article.type === 'documentation')
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'en'))
    .slice(0, 4);

  const graph: GraphData = {
    version: 1,
    generatedAt: builtAt,
    nodes,
    edges: [...edges.values()].sort(
      (a, b) =>
        a.source.localeCompare(b.source) ||
        a.target.localeCompare(b.target) ||
        a.type.localeCompare(b.type),
    ),
  };

  return {
    articles,
    articlesBySlug,
    blog: blogPosts,
    blogBySlug,
    lore,
    loreByKey,
    universes,
    universesById,
    categories: categoryTree,
    graph,
    backlinks,
    stats,
    featured,
    recentlyAdded,
    recentlyUpdatedDocs,
    popularCategories: rankPopularCategories(categoryTree, 6),
  };
}

/** Resolve a record used when recording backlink sources. */
export function getBacklinks(archive: Archive, targetKey: string): LinkedRecord[] {
  return archive.backlinks.get(targetKey) ?? [];
}

/** Look up the records related to an article, preserving authored order. */
export function getRelatedArticles(archive: Archive, article: ArchiveArticle): ArchiveArticle[] {
  return article.related
    .map((slug) => archive.articlesBySlug.get(slug))
    .filter((item): item is ArchiveArticle => Boolean(item));
}

/** Resolve lore relationships to their target records. */
export function getRelationshipTargets(
  archive: Archive,
  record: ArchiveLore,
): { relationship: Relationship; target: ArchiveLore }[] {
  return record.relationships
    .map((relationship) => ({
      relationship,
      target: archive.loreByKey.get(`${record.universeId}/${relationship.target}`),
    }))
    .filter((item): item is { relationship: Relationship; target: ArchiveLore } => Boolean(item.target));
}

/** Articles in a category and all its descendants. */
export function getCategoryArticles(archive: Archive, categoryId: string): ArchiveArticle[] {
  return archive.articles.filter(
    (article) =>
      article.categoryId === categoryId || article.categoryId.startsWith(`${categoryId}/`),
  );
}

/** Resolve a typed internal reference for sitemap/route-aware helpers. */
export function nodeKindForTarget(target: { type: string }): NodeKind | null {
  if (target.type === 'article') return 'article';
  if (target.type === 'lore') return 'lore';
  if (target.type === 'category') return 'category';
  return null;
}

export function categorySummary(tree: CategoryTree) {
  return [...tree.roots].sort(compareByOrder);
}
