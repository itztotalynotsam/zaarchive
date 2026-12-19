export type InternalTarget =
  | { type: 'article'; slug: string }
  | { type: 'blog'; slug: string }
  | { type: 'lore'; universe: string; slug: string }
  | { type: 'universe'; universe: string }
  | { type: 'category'; id: string }
  | { type: 'route'; path: string };

export type NodeKind = 'article' | 'blog' | 'lore' | 'category';

export interface GraphNode {
  id: string;
  kind: NodeKind;
  title: string;
  url: string;
  categoryId?: string;
  universe?: string;
  entityType?: string;
  tags?: string[];
}

export type GraphEdgeType =
  | 'internal-link'
  | 'related'
  | 'relationship'
  | 'category-membership';

export interface GraphEdge {
  source: string;
  target: string;
  type: GraphEdgeType;
  label?: string;
  occurrences?: number;
}

export interface GraphData {
  version: 1;
  generatedAt: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Resolve an internal, base-aware archive URL into a typed target.
 * External URLs, hashes and mail links return null.
 */
export function parseInternalUrl(
  rawUrl: string,
  base = '/zaarchive',
): InternalTarget | null {
  if (!rawUrl || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) return null;
  const withoutSuffix = rawUrl.split('#')[0].split('?')[0];
  const normalizedBase = base && base !== '/' ? base.replace(/\/+$/, '') : '';
  let path = withoutSuffix;
  if (normalizedBase && (path === normalizedBase || path.startsWith(`${normalizedBase}/`))) {
    path = path.slice(normalizedBase.length) || '/';
  }
  path = path.replace(/\/+$/, '') || '/';

  let match = /^\/articles\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if (match) return { type: 'article', slug: match[1] };

  match = /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if (match) return { type: 'blog', slug: match[1] };

  match = /^\/lore\/([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if (match) return { type: 'lore', universe: match[1], slug: match[2] };

  match = /^\/lore\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if (match) return { type: 'universe', universe: match[1] };

  match = /^\/categories\/([a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)$/.exec(path);
  if (match) return { type: 'category', id: match[1] };

  return { type: 'route', path: safeDecode(path) };
}

/**
 * Extract Markdown links that point at root-relative archive paths.
 * Fenced code blocks and inline code are ignored so code samples do not
 * create false graph edges or validation errors.
 */
export function extractMarkdownLinks(markdown: string): string[] {
  if (!markdown) return [];
  const normalized = markdown.replace(/\r\n?/g, '\n');
  const withoutCode = normalized
    .replace(/^(\s*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\s*\2[ \t]*$/gm, '')
    .replace(/`[^`\n]+`/g, '');
  const urls: string[] = [];
  const pushIfInternal = (raw: string) => {
    const url = raw.replace(/^<|>$/g, '');
    if (url.startsWith('/') && !url.startsWith('//')) urls.push(url);
  };

  // Inline links and images: [text](url "optional title") / ![alt](url)
  const inlinePattern =
    /(!?)\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
  for (const match of withoutCode.matchAll(inlinePattern)) {
    if (match[1] === '!') continue;
    pushIfInternal(match[2]);
  }

  // Reference-style link definitions: [label]: /articles/slug/ "optional title"
  const definitionPattern = /^[ \t]{0,3}\[([^\]^][^\]]*)\]:[ \t]*(<[^>]+>|\S+)/gm;
  for (const match of withoutCode.matchAll(definitionPattern)) {
    pushIfInternal(match[2]);
  }

  return [...new Set(urls)];
}

export function graphKey(kind: 'article' | 'blog' | 'lore', key: string): string {
  return `${kind}:${key}`;
}
