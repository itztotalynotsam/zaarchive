/**
 * Base-aware helpers for Markdown authored in ZAARCHIVE.
 * Authors write internal links as base-less archive paths, e.g.
 *   [Orange Slovakia](/articles/orange-slovakia/)
 * and the build prefixes the deployment base.
 */

/** @param {string} base */
export function normalizeBase(base) {
  if (!base || base === '/') return '';
  return `/${String(base).replace(/^\/+|\/+$/g, '')}`;
}

/**
 * Prefix a root-relative Markdown URL with the deployment base.
 * Leaves hashes, queries, relative links, mail links and absolute URLs alone.
 * @param {string} url
 * @param {string} base
 * @returns {string}
 */
export function rewriteMarkdownUrl(url, base) {
  if (!url || typeof url !== 'string') return url;
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  const normalizedBase = normalizeBase(base);
  if (!normalizedBase) return url;
  if (url === normalizedBase || url.startsWith(`${normalizedBase}/`)) return url;
  return `${normalizedBase}${url}`;
}

/**
 * Recursively walk an mdast/hast tree.
 * @param {any} node
 * @param {(node: any) => void} visitor
 */
function walk(node, visitor) {
  if (!node || typeof node !== 'object') return;
  visitor(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, visitor);
  }
}

/**
 * Remark plugin: make root-relative links and reference definitions
 * compatible with the configured base path.
 * @param {{ base?: string }} [options]
 */
export function remarkArchiveLinks(options = {}) {
  const base = options.base ?? '';
  return (tree) => {
    walk(tree, (node) => {
      if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
        node.url = rewriteMarkdownUrl(node.url, base);
      }
    });
  };
}
