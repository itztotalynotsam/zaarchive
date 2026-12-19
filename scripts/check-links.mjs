#!/usr/bin/env node
/**
 * Offline validation of the production build in dist/.
 *
 * Checks every internal link, asset, fragment, raw Markdown route, canonical
 * URL, sitemap entry, robots policy, llms.txt entry and JSON endpoint. External
 * URLs are counted but never fetched, so the check is deterministic and safe
 * to run in CI without network access.
 *
 * Usage: npm run build && npm run verify:links
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteConfig } from '../site.config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = siteConfig.base.replace(/\/+$/, '');
const ORIGIN = siteConfig.siteUrl.replace(/\/+$/, '');
const FULL_BASE = `${ORIGIN}${BASE}`;
const verbose = process.argv.includes('--verbose');

const errors = [];
const warnings = [];
const stats = {
  htmlPages: 0,
  internalLinks: 0,
  assets: 0,
  fragments: 0,
  externalLinks: 0,
  sitemapUrls: 0,
  rawMarkdown: 0,
};

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function relative(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

function walk(dir, predicate = () => true) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, predicate));
    else if (entry.isFile() && predicate(full)) results.push(full);
  }
  return results.sort((a, b) => a.localeCompare(b));
}

if (!fs.existsSync(DIST) || !fs.statSync(DIST).isDirectory()) {
  console.error('dist/ was not found. Run "npm run build" before "npm run verify:links".');
  process.exit(1);
}

/** Decode the handful of HTML entities that can appear in URLs and attributes. */
function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function safeDecodeUri(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Map a dist HTML file to its public URL path (including the deployment base). */
function pagePathForFile(file) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  if (rel === 'index.html') return `${BASE}/`;
  if (rel === '404.html') return `${BASE}/404.html`;
  if (rel.endsWith('/index.html')) return `${BASE}/${rel.slice(0, -'index.html'.length)}`;
  return `${BASE}/${rel}`;
}

const htmlFiles = walk(DIST, (file) => file.endsWith('.html'));
stats.htmlPages = htmlFiles.length;

// --- Pass 1: collect ids per HTML page for fragment validation ---------------
const idsByPage = new Map();
const htmlByPage = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const pagePath = pagePathForFile(file);
  htmlByPage.set(pagePath, { file, html });
  const ids = new Set();
  for (const match of html.matchAll(/\bid="([^"]+)"/g)) ids.add(decodeEntities(match[1]));
  idsByPage.set(pagePath, ids);
}

/**
 * Resolve a public archive URL path (e.g. "/zaarchive/articles/5g-sa/") to a file in dist/.
 * Returns { file, kind: 'html' | 'file', pagePath? } or null.
 */
function resolvePublicPath(publicPath) {
  if (!publicPath.startsWith(`${BASE}/`) && publicPath !== BASE) return null;
  const archivePath = publicPath === BASE ? '/' : publicPath.slice(BASE.length);
  const decoded = safeDecodeUri(archivePath).replace(/\\/g, '/');
  // Never allow traversal outside dist/.
  const normalized = path.posix.normalize(decoded);
  if (!normalized.startsWith('/') || normalized.includes('/../')) return null;

  if (normalized === '/') {
    const file = path.join(DIST, 'index.html');
    return fs.existsSync(file) ? { file, kind: 'html', pagePath: `${BASE}/` } : null;
  }

  if (normalized.endsWith('/')) {
    const file = path.join(DIST, ...normalized.split('/').filter(Boolean), 'index.html');
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return { file, kind: 'html', pagePath: `${BASE}${normalized}` };
    }
    return null;
  }

  const file = path.join(DIST, ...normalized.split('/').filter(Boolean));
  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    const isHtml = file.endsWith('.html');
    return {
      file,
      kind: isHtml ? 'html' : 'file',
      pagePath: isHtml ? pagePathForFile(file) : undefined,
    };
  }

  // Tolerate links to directory pages without a trailing slash only for diagnostics;
  // trailingSlash: 'always' means authors should use the slash form.
  const dirIndex = path.join(file, 'index.html');
  if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
    return {
      file: dirIndex,
      kind: 'html',
      pagePath: `${BASE}${normalized}/`,
      missingTrailingSlash: true,
    };
  }

  return null;
}

function stripQueryAndHash(url) {
  const hashIndex = url.indexOf('#');
  const hash = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';
  const withoutHash = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
  const queryIndex = withoutHash.indexOf('?');
  const withoutQuery = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  return { pathname: withoutQuery, hash };
}

/**
 * Check one URL reference from a page.
 * @param {string} rawRef
 * @param {{ pagePath: string, context: string, kind?: 'link' | 'asset' }} options
 */
function checkReference(rawRef, options) {
  const { pagePath, context, kind = 'link' } = options;
  const ref = decodeEntities(String(rawRef)).trim();
  if (!ref) return;
  if (/^(?:mailto:|tel:|data:|javascript:|blob:)/i.test(ref)) return;
  if (ref.startsWith('{{') || ref.includes('${')) return;

  // Pure fragment.
  if (ref.startsWith('#')) {
    const fragment = safeDecodeUri(ref.slice(1));
    if (!fragment) return;
    stats.fragments += 1;
    const ids = idsByPage.get(pagePath);
    if (ids && !ids.has(fragment)) {
      fail(`${context}: missing fragment "#${fragment}" on ${pagePath}`);
    }
    return;
  }

  let publicPath = '';
  let hash = '';
  if (ref.startsWith('//')) {
    stats.externalLinks += 1;
    return;
  }

  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(ref);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') return;
    if (ref === FULL_BASE || ref.startsWith(`${FULL_BASE}/`) || ref.startsWith(`${FULL_BASE}?`) || ref.startsWith(`${FULL_BASE}#`)) {
      const rest = ref.slice(FULL_BASE.length) || '/';
      const split = stripQueryAndHash(rest);
      publicPath = `${BASE}${split.pathname.startsWith('/') ? '' : '/'}${split.pathname}`;
      hash = split.hash;
    } else if (ref.startsWith(`${ORIGIN}/`) || ref === ORIGIN) {
      // A link to the right host but outside the project base will 404 on GitHub Pages.
      fail(`${context}: own-site URL is missing the "${BASE}/" base prefix: ${ref}`);
      return;
    } else {
      stats.externalLinks += 1;
      return;
    }
  } else if (ref.startsWith('/')) {
    const split = stripQueryAndHash(ref);
    publicPath = split.pathname;
    hash = split.hash;
    if (!publicPath.startsWith(`${BASE}/`) && publicPath !== BASE) {
      fail(`${context}: root-relative URL is missing the "${BASE}" base prefix: ${ref}`);
      return;
    }
  } else if (ref.startsWith('?')) {
    // Same-page query (for example a GET form action) is fine.
    return;
  } else {
    // Relative URLs are not expected in this build; resolve them against the page for robustness.
    const baseUrl = new URL(`${ORIGIN}${pagePath}`);
    try {
      const resolved = new URL(ref, baseUrl);
      if (resolved.origin === ORIGIN && (resolved.pathname === BASE || resolved.pathname.startsWith(`${BASE}/`))) {
        publicPath = resolved.pathname;
        hash = resolved.hash.replace(/^#/, '');
      } else {
        warn(`${context}: relative URL could not be normalized: ${ref}`);
        return;
      }
    } catch {
      fail(`${context}: malformed URL: ${ref}`);
      return;
    }
  }

  if (kind === 'asset') stats.assets += 1;
  else stats.internalLinks += 1;

  const resolved = resolvePublicPath(publicPath);
  if (!resolved) {
    fail(`${context}: broken ${kind === 'asset' ? 'asset' : 'link'} target: ${ref}`);
    return;
  }
  if (resolved.missingTrailingSlash) {
    fail(`${context}: page link should end with a trailing slash: ${ref}`);
  }
  if (hash) {
    const fragment = safeDecodeUri(hash);
    if (fragment && resolved.kind === 'html') {
      stats.fragments += 1;
      const ids = idsByPage.get(resolved.pagePath);
      if (ids && !ids.has(fragment)) {
        fail(`${context}: missing fragment "#${fragment}" at ${ref}`);
      }
    }
  }
}

function parseAttributes(tag) {
  const attrs = {};
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (const match of tag.matchAll(pattern)) {
    attrs[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? '');
  }
  return attrs;
}

// --- Pass 2: inspect every HTML page ----------------------------------------
const canonicals = new Map();
for (const [pagePath, { file, html }] of htmlByPage) {
  const label = relative(file);
  const withoutScripts = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (match) => (/\bsrc=/.test(match) ? match : ''))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  for (const match of withoutScripts.matchAll(/<([a-zA-Z][\w:-]*)\b[^>]*>/g)) {
    const tagText = match[0];
    const tagName = match[1].toLowerCase();
    const attrs = parseAttributes(tagText);
    const context = `${label} <${tagName}>`;

    if (attrs.href !== undefined) {
      const rel = (attrs.rel ?? '').toLowerCase();
      if (tagName === 'link' && rel === 'canonical') {
        canonicals.set(pagePath, attrs.href);
      } else {
        checkReference(attrs.href, { pagePath, context, kind: 'link' });
      }
    }
    if (attrs.src !== undefined) {
      checkReference(attrs.src, { pagePath, context, kind: 'asset' });
    }
    if (attrs.action !== undefined) {
      // GET forms point at complete pages; the query string is intentionally ignored.
      checkReference(attrs.action, { pagePath, context, kind: 'link' });
    }
    if (attrs.srcset !== undefined) {
      for (const candidate of attrs.srcset.split(',')) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) checkReference(url, { pagePath, context: `${context} srcset`, kind: 'asset' });
      }
    }
    if (attrs.poster !== undefined) {
      checkReference(attrs.poster, { pagePath, context: `${context} poster`, kind: 'asset' });
    }
    if (tagName === 'meta' && attrs.property === 'og:image' && attrs.content) {
      checkReference(attrs.content, { pagePath, context: `${context} og:image`, kind: 'asset' });
    }
    if (tagName === 'meta' && attrs.name === 'twitter:image' && attrs.content) {
      checkReference(attrs.content, { pagePath, context: `${context} twitter:image`, kind: 'asset' });
    }
    if (
      (tagName === 'a' || tagName === 'area') &&
      attrs.target === '_blank' &&
      !/\bnoopener\b/.test(attrs.rel ?? '')
    ) {
      fail(`${context}: target="_blank" link is missing rel="noopener": ${attrs.href ?? '(no href)'}`);
    }
    if (tagName === 'a' && attrs.href && !attrs.href.startsWith('#') && !/^(?:mailto:|tel:)/i.test(attrs.href)) {
      if (!/^(?:https?:)?\/\//i.test(attrs.href) && !attrs.href.startsWith(`${BASE}/`) && attrs.href !== BASE) {
        // Already reported by checkReference, retained for clarity.
      }
      const isExternal = /^https?:\/\//i.test(attrs.href) && !attrs.href.startsWith(`${FULL_BASE}/`) && attrs.href !== FULL_BASE;
      if (isExternal && attrs.target !== '_blank') {
        warn(`${context}: external link does not open in a new tab: ${attrs.href}`);
      }
    }
  }

  // Inline style background images (rare, but cheap to validate).
  for (const match of withoutScripts.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)) {
    const url = match[2];
    if (!/^data:/i.test(url)) checkReference(url, { pagePath, context: `${label} inline style`, kind: 'asset' });
  }
}

// Canonical URL of every page should point to that page.
for (const [pagePath, canonical] of canonicals) {
  const expected = `${ORIGIN}${pagePath === `${BASE}/404.html` ? `${BASE}/404.html` : pagePath}`;
  if (canonical !== expected) {
    fail(`${pagePath}: canonical URL is "${canonical}", expected "${expected}"`);
  }
}

// --- Structured endpoints --------------------------------------------------
function readJson(relPath) {
  const file = path.join(DIST, relPath);
  if (!fs.existsSync(file)) {
    fail(`dist/${relPath} is missing.`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`dist/${relPath} is not valid JSON: ${error.message}`);
    return null;
  }
}

function checkAbsoluteUrl(value, context) {
  if (typeof value !== 'string' || !value.startsWith(`${FULL_BASE}/`)) {
    fail(`${context}: expected an absolute URL under ${FULL_BASE}/, got ${JSON.stringify(value)}`);
    return;
  }
  checkReference(value, { pagePath: `${BASE}/`, context, kind: 'link' });
}

const archiveIndex = readJson('archive-index.json');
if (archiveIndex) {
  if (archiveIndex.version !== 1) fail('archive-index.json: version must be 1');
  if (archiveIndex.site?.url !== `${FULL_BASE}/`) fail('archive-index.json: site.url is wrong');
  if (archiveIndex.site?.llmsTxt !== `${FULL_BASE}/llms.txt`) fail('archive-index.json: site.llmsTxt is wrong');
  if (archiveIndex.site?.searchIndex !== `${FULL_BASE}/search-index.json`) fail('archive-index.json: site.searchIndex is wrong');
  if (archiveIndex.site?.graph !== `${FULL_BASE}/graph.json`) fail('archive-index.json: site.graph is wrong');
  if (archiveIndex.site?.sitemap !== `${FULL_BASE}/sitemap.xml`) fail('archive-index.json: site.sitemap is wrong');
  if (archiveIndex.lorePathTemplate !== `${FULL_BASE}/lore/{universe}/{slug}/`) {
    fail('archive-index.json: lorePathTemplate is wrong');
  }

  const articles = Array.isArray(archiveIndex.articles) ? archiveIndex.articles : [];
  const blog = Array.isArray(archiveIndex.blog) ? archiveIndex.blog : [];
  const lore = Array.isArray(archiveIndex.lore) ? archiveIndex.lore : [];
  const categories = Array.isArray(archiveIndex.categories) ? archiveIndex.categories : [];
  const universes = Array.isArray(archiveIndex.universes) ? archiveIndex.universes : [];

  if (articles.length === 0) fail('archive-index.json: no articles found');
  if (categories.length === 0) fail('archive-index.json: no categories found');
  if (archiveIndex.stats?.articles !== articles.length) fail('archive-index.json: stats.articles mismatch');
  if (archiveIndex.stats?.lore !== lore.length) fail('archive-index.json: stats.lore mismatch');
  if (archiveIndex.stats?.categories !== categories.length) fail('archive-index.json: stats.categories mismatch');
  if (archiveIndex.stats?.universes !== universes.length) fail('archive-index.json: stats.universes mismatch');
  if (archiveIndex.stats?.entries !== articles.length + blog.length + lore.length) fail('archive-index.json: stats.entries mismatch');

  const slugs = new Set();
  for (const article of articles) {
    const context = `archive-index.json article "${article.slug}"`;
    if (slugs.has(article.slug)) fail(`${context}: duplicate slug`);
    slugs.add(article.slug);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(article.slug))) fail(`${context}: invalid slug`);
    checkAbsoluteUrl(article.url, `${context}.url`);
    checkAbsoluteUrl(article.rawMarkdownUrl, `${context}.rawMarkdownUrl`);
    checkAbsoluteUrl(article.categoryUrl, `${context}.categoryUrl`);
    if (!Array.isArray(article.tags) || article.tags.length === 0) fail(`${context}: tags missing`);
    if (!article.references.every((ref) => typeof ref.title === 'string' && ref.title.length > 0)) {
      fail(`${context}: reference without title`);
    }
    // Raw Markdown endpoint must exist and contain frontmatter.
    const rawFile = path.join(DIST, 'articles', `${article.slug}.md`);
    if (!fs.existsSync(rawFile)) {
      fail(`${context}: raw Markdown file dist/articles/${article.slug}.md is missing`);
    } else {
      const raw = fs.readFileSync(rawFile, 'utf8');
      stats.rawMarkdown += 1;
      if (!raw.startsWith('---\n') || !raw.includes('\n---\n')) {
        fail(`${context}: raw Markdown does not start with frontmatter`);
      }
      if (!raw.includes('title:')) fail(`${context}: raw Markdown frontmatter has no title`);
    }
  }

  const blogSlugs = new Set();
  for (const post of blog) {
    const context = `archive-index.json blog "${post.slug}"`;
    if (blogSlugs.has(post.slug)) fail(`${context}: duplicate slug`);
    blogSlugs.add(post.slug);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(post.slug))) fail(`${context}: invalid slug`);
    checkAbsoluteUrl(post.url, `${context}.url`);
    if (!Array.isArray(post.tags) || post.tags.length === 0) fail(`${context}: tags missing`);
  }

  const loreIds = new Set();
  for (const record of lore) {
    const context = `archive-index.json lore "${record.id}"`;
    if (record.fiction !== true) fail(`${context}: fiction flag must be true`);
    if (loreIds.has(record.id)) fail(`${context}: duplicate id`);
    loreIds.add(record.id);
    checkAbsoluteUrl(record.url, `${context}.url`);
    checkAbsoluteUrl(record.rawMarkdownUrl, `${context}.rawMarkdownUrl`);
    checkReference(record.url, { pagePath: `${BASE}/`, context, kind: 'link' });
    const rawFile = path.join(DIST, 'lore', record.universe, `${record.slug}.md`);
    if (!fs.existsSync(rawFile)) {
      fail(`${context}: raw Markdown file dist/lore/${record.universe}/${record.slug}.md is missing`);
    } else if (!fs.readFileSync(rawFile, 'utf8').startsWith('---\n')) {
      fail(`${context}: raw Markdown does not start with frontmatter`);
    } else {
      stats.rawMarkdown += 1;
    }
    for (const relationship of record.relationships ?? []) {
      if (!loreIds.has(`${record.universe}/${relationship.target}`) && !lore.some((item) => item.id === `${record.universe}/${relationship.target}`)) {
        fail(`${context}: relationship targets unknown record "${relationship.target}"`);
      }
    }
  }

  for (const category of categories) {
    const context = `archive-index.json category "${category.id}"`;
    checkAbsoluteUrl(category.url, `${context}.url`);
    if (category.parentId && !categories.some((item) => item.id === category.parentId)) {
      fail(`${context}: parent category "${category.parentId}" is missing`);
    }
  }

  for (const universe of universes) {
    const context = `archive-index.json universe "${universe.id}"`;
    if (universe.fiction !== true) fail(`${context}: fiction flag must be true`);
    checkAbsoluteUrl(universe.url, `${context}.url`);
    if (universe.entryCount !== universe.entryIds.length) fail(`${context}: entryCount mismatch`);
    for (const entryId of universe.entryIds) {
      if (!loreIds.has(entryId)) fail(`${context}: lists unknown entry "${entryId}"`);
    }
  }

  for (const [key, records] of Object.entries(archiveIndex.backlinks ?? {})) {
    for (const record of records) {
      checkAbsoluteUrl(record.url, `archive-index.json backlink ${key} → ${record.key}`);
    }
  }
}

const graph = readJson('graph.json');
if (graph) {
  if (graph.version !== 1) fail('graph.json: version must be 1');
  const nodeIds = new Set();
  for (const node of graph.nodes ?? []) {
    if (nodeIds.has(node.id)) fail(`graph.json: duplicate node id "${node.id}"`);
    nodeIds.add(node.id);
    checkAbsoluteUrl(node.url, `graph.json node "${node.id}"`);
  }
  const edgeCounts = new Map();
  for (const edge of graph.edges ?? []) {
    if (!nodeIds.has(edge.source)) fail(`graph.json: edge source "${edge.source}" is not a node`);
    if (!nodeIds.has(edge.target)) fail(`graph.json: edge target "${edge.target}" is not a node`);
    edgeCounts.set(edge.type, (edgeCounts.get(edge.type) ?? 0) + 1);
  }
  for (const type of ['internal-link', 'related', 'relationship', 'category-membership']) {
    if (!edgeCounts.get(type)) warn(`graph.json: no edges of type "${type}"`);
  }
}

const searchIndex = readJson('search-index.json');
if (searchIndex) {
  if (searchIndex.version !== 1) fail('search-index.json: version must be 1');
  if (searchIndex.count !== searchIndex.index?.documentCount) fail('search-index.json: count mismatch');
  if (archiveIndex) {
    const expected = (archiveIndex.articles?.length ?? 0) + (archiveIndex.lore?.length ?? 0);
    if (searchIndex.count !== expected) {
      fail(`search-index.json: indexed ${searchIndex.count} documents, expected ${expected}`);
    }
    const docIds = new Set(Object.values(searchIndex.index?.documentIds ?? {}));
    for (const article of archiveIndex.articles ?? []) {
      if (!docIds.has(`article:${article.slug}`)) fail(`search-index.json: missing article:${article.slug}`);
    }
    for (const record of archiveIndex.lore ?? []) {
      if (!docIds.has(`lore:${record.id}`)) fail(`search-index.json: missing lore:${record.id}`);
    }
  }
}

// --- Sitemap, robots.txt and llms.txt --------------------------------------
const sitemapFile = path.join(DIST, 'sitemap.xml');
if (!fs.existsSync(sitemapFile)) {
  fail('dist/sitemap.xml is missing.');
} else {
  const sitemap = fs.readFileSync(sitemapFile, 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decodeEntities(match[1]));
  stats.sitemapUrls = locs.length;
  const seenLocs = new Set();
  const sitemapPaths = new Set();
  for (const loc of locs) {
    if (seenLocs.has(loc)) fail(`sitemap.xml: duplicate <loc> ${loc}`);
    seenLocs.add(loc);
    if (!loc.startsWith(`${FULL_BASE}/`)) {
      fail(`sitemap.xml: URL is outside ${FULL_BASE}/: ${loc}`);
      continue;
    }
    const publicPath = loc.slice(ORIGIN.length);
    sitemapPaths.add(publicPath);
    const resolved = resolvePublicPath(publicPath);
    if (!resolved) fail(`sitemap.xml: URL has no built page: ${loc}`);
    else if (resolved.kind !== 'html') fail(`sitemap.xml: URL does not resolve to an HTML page: ${loc}`);
  }
  for (const lastmod of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod[1])) fail(`sitemap.xml: invalid <lastmod> ${lastmod[1]}`);
  }
  // Every built HTML page except 404.html should appear in the sitemap.
  for (const [pagePath, { file }] of htmlByPage) {
    if (path.basename(file) === '404.html' && pagePath === `${BASE}/404.html`) continue;
    if (!sitemapPaths.has(pagePath)) fail(`sitemap.xml: built page is missing from the sitemap: ${pagePath}`);
  }
}

const robotsFile = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsFile)) {
  fail('dist/robots.txt is missing.');
} else {
  const robots = fs.readFileSync(robotsFile, 'utf8');
  if (!/^User-agent:\s*\*/m.test(robots)) fail('robots.txt: missing "User-agent: *"');
  if (!/^Allow:\s*\//m.test(robots)) fail('robots.txt: missing "Allow: /"');
  const sitemapLine = robots.match(/^Sitemap:\s*(\S+)/m)?.[1];
  if (sitemapLine !== `${FULL_BASE}/sitemap.xml`) {
    fail(`robots.txt: Sitemap should be ${FULL_BASE}/sitemap.xml, got ${sitemapLine ?? '(missing)'}`);
  }
}

const llmsFile = path.join(DIST, 'llms.txt');
if (!fs.existsSync(llmsFile)) {
  fail('dist/llms.txt is missing.');
} else {
  const llms = fs.readFileSync(llmsFile, 'utf8');
  if (!llms.startsWith('# ZAARCHIVE')) fail('llms.txt: should start with "# ZAARCHIVE"');
  const required = [
    `${FULL_BASE}/archive-index.json`,
    `${FULL_BASE}/search-index.json`,
    `${FULL_BASE}/graph.json`,
    `${FULL_BASE}/sitemap.xml`,
    `${FULL_BASE}/robots.txt`,
    `${FULL_BASE}/`,
    `${FULL_BASE}/articles/`,
    `${FULL_BASE}/categories/`,
    `${FULL_BASE}/lore/`,
    `${FULL_BASE}/search/`,
    `${FULL_BASE}/contribute/`,
  ];
  for (const url of required) {
    if (!llms.includes(url)) fail(`llms.txt: missing endpoint/page ${url}`);
  }
  if (archiveIndex) {
    for (const article of archiveIndex.articles ?? []) {
      if (!llms.includes(article.url)) fail(`llms.txt: missing article ${article.url}`);
      if (!llms.includes(article.rawMarkdownUrl)) fail(`llms.txt: missing raw Markdown ${article.rawMarkdownUrl}`);
    }
    for (const record of archiveIndex.lore ?? []) {
      if (!llms.includes(record.url)) fail(`llms.txt: missing lore record ${record.url}`);
      if (!llms.includes(record.rawMarkdownUrl)) fail(`llms.txt: missing raw Markdown ${record.rawMarkdownUrl}`);
    }
    for (const universe of archiveIndex.universes ?? []) {
      if (!llms.includes(universe.url)) fail(`llms.txt: missing universe ${universe.url}`);
    }
    for (const category of archiveIndex.categories ?? []) {
      if (!llms.includes(category.url)) fail(`llms.txt: missing category ${category.url}`);
    }
  }
  if (/localhost|127\.0\.0\.1/i.test(llms)) fail('llms.txt: contains a local development URL');
}

// --- Required static files and base-path sanity -----------------------------
for (const requiredFile of ['index.html', '404.html', 'search/index.html', '.nojekyll', 'favicon.svg', 'og-default.png']) {
  if (!fs.existsSync(path.join(DIST, requiredFile))) fail(`dist/${requiredFile} is missing.`);
}

// Nothing should link to the un-based site root.
for (const [pagePath, { html }] of htmlByPage) {
  if (html.includes('href="/articles/') || html.includes('href="/categories/') || html.includes('href="/lore/') || html.includes('href="/search/')) {
    fail(`${pagePath}: contains an internal link without the "${BASE}" base prefix`);
  }
  if (/localhost|127\.0\.0\.1/i.test(html)) {
    fail(`${pagePath}: contains a local development URL`);
  }
}

// --- Report -----------------------------------------------------------------
if (verbose) {
  console.log('Checked:', JSON.stringify(stats, null, 2));
}
if (warnings.length > 0) {
  console.log(`Warnings (${warnings.length}):`);
  for (const message of warnings.slice(0, 30)) console.log(`  - ${message}`);
  if (warnings.length > 30) console.log(`  … and ${warnings.length - 30} more`);
}
if (errors.length > 0) {
  console.error(`Link validation failed with ${errors.length} error(s):`);
  for (const message of errors.slice(0, 80)) console.error(`  ✗ ${message}`);
  if (errors.length > 80) console.error(`  … and ${errors.length - 80} more`);
  process.exit(1);
}

console.log(
  `Link validation passed: ${stats.htmlPages} HTML pages, ${stats.internalLinks} internal links, ${stats.assets} assets, ${stats.fragments} fragments, ${stats.rawMarkdown} raw Markdown files, ${stats.sitemapUrls} sitemap URLs (${stats.externalLinks} external links skipped).`,
);
