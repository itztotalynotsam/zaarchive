import { siteConfig } from '../../site.config.mjs';

const RAW_BASE = siteConfig.base.replace(/\/+$/, '');
export const BASE_PATH = RAW_BASE;
export const SITE_ORIGIN = siteConfig.siteUrl.replace(/\/+$/, '');

/**
 * Prefix a base-less, root-relative path with the deployment base.
 * Absolute URLs, protocol-relative URLs and hashes are returned unchanged.
 */
export function withBase(path = '/'): string {
  if (!path) path = '/';
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (RAW_BASE && (normalized === RAW_BASE || normalized.startsWith(`${RAW_BASE}/`))) {
    return normalized;
  }
  return `${RAW_BASE}${normalized}` || '/';
}

/** Absolute canonical URL for a base-less archive path. */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_ORIGIN}${withBase(path)}`;
}

export function articlePath(slug: string): string {
  return `/articles/${slug}/`;
}

export function articleUrl(slug: string): string {
  return withBase(articlePath(slug));
}

export function rawArticleUrl(slug: string): string {
  return withBase(`/articles/${slug}.md`);
}

export function blogPath(slug: string): string {
  return `/blog/${slug}/`;
}

export function blogUrl(slug: string): string {
  return withBase(blogPath(slug));
}

export function rawBlogUrl(slug: string): string {
  return withBase(`/blog/${slug}.md`);
}

export function categoryPath(id: string): string {
  return `/categories/${id}/`;
}

export function categoryUrl(id: string): string {
  return withBase(categoryPath(id));
}

export function loreIndexPath(): string {
  return '/lore/';
}

export function universePath(universe: string): string {
  return `/lore/${universe}/`;
}

export function lorePath(universe: string, slug: string): string {
  return `/lore/${universe}/${slug}/`;
}

export function loreUrl(universe: string, slug: string): string {
  return withBase(lorePath(universe, slug));
}

export function rawLoreUrl(universe: string, slug: string): string {
  return withBase(`/lore/${universe}/${slug}.md`);
}

export function searchPath(query?: string): string {
  if (!query) return '/search/';
  return `/search/?q=${encodeURIComponent(query)}`;
}

export function searchUrl(query?: string): string {
  return withBase(searchPath(query));
}

export function tagSearchPath(tag: string): string {
  const safe = tag.replace(/"/g, '');
  return searchPath(`tag:"${safe}"`);
}

export function categorySearchPath(title: string): string {
  const safe = title.replace(/"/g, '');
  return searchPath(`category:"${safe}"`);
}

/** Format an ISO date (YYYY-MM-DD) without local-timezone drift. */
export function formatDate(isoDate: string, style: 'short' | 'long' = 'short'): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** Build a compact YYYY.MM.DD stamp in UTC. */
export function dateStamp(value: string | Date = new Date()): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10).replace(/-/g, '.');
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
