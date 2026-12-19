/**
 * Rehype plugin for rendered article HTML.
 * - marks external links so they open safely in a new tab
 * - adds lazy loading/async decoding to content images
 * - turns standalone images with a Markdown title into figures with captions
 * - wraps tables in keyboard-focusable horizontal scroll regions
 * - records internal article links for styling
 */

/** @param {any} node @returns {string} */
function textContent(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value ?? '';
  if (Array.isArray(node.children)) return node.children.map(textContent).join('');
  return '';
}

/** @param {any} node @param {string} className */
function addClass(node, className) {
  const props = (node.properties ??= {});
  const current = props.className;
  const classes = Array.isArray(current) ? current : current ? [String(current)] : [];
  if (!classes.includes(className)) classes.push(className);
  props.className = classes;
}

/**
 * @param {any} paragraph
 * @returns {boolean}
 */
function convertImageParagraph(paragraph) {
  if (paragraph.tagName !== 'p' || !Array.isArray(paragraph.children)) return false;
  const meaningful = paragraph.children.filter(
    (child) => !(child.type === 'text' && /^\s*$/.test(child.value ?? '')),
  );
  if (meaningful.length !== 1) return false;
  const image = meaningful[0];
  if (!image || image.type !== 'element' || image.tagName !== 'img') return false;

  const title = image.properties?.title;
  if (!title) {
    addClass(paragraph, 'prose-image');
    return false;
  }

  delete image.properties.title;
  addClass(image, 'prose-figure-image');
  paragraph.tagName = 'figure';
  paragraph.properties = {};
  addClass(paragraph, 'prose-figure');
  paragraph.children = [
    image,
    {
      type: 'element',
      tagName: 'figcaption',
      properties: {},
      children: [{ type: 'text', value: String(title) }],
    },
  ];
  return true;
}

/**
 * @param {any} table
 * @returns {any}
 */
function wrapTable(table) {
  const label = textContent(table).replace(/\s+/g, ' ').trim().slice(0, 70);
  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['table-scroll'],
      tabIndex: 0,
      role: 'region',
      'aria-label': label ? `Scrollable table: ${label}` : 'Scrollable table',
    },
    children: [table],
  };
}

/**
 * @param {{ origin?: string, base?: string }} [options]
 */
export function rehypeArchiveEnhance(options = {}) {
  const origin = options.origin ?? '';
  const base = options.base && options.base !== '/' ? options.base.replace(/\/$/, '') : '';

  return (tree) => {
    /** @param {any} node */
    const visit = (node) => {
      if (!node) return;

      // The root node is a "root" element-less container; still descend into it.
      if (node.type === 'element') {
        if (node.tagName === 'a') {
          const href = node.properties?.href;
          if (typeof href === 'string') {
            if (/^https?:\/\//i.test(href) && (!origin || !href.startsWith(origin))) {
              node.properties.target = '_blank';
              node.properties.rel = 'noopener noreferrer';
              node.properties['data-external'] = 'true';
              addClass(node, 'external-link');
            } else if (href.startsWith('/') && !href.startsWith('//')) {
              node.properties['data-internal'] = 'true';
              addClass(node, 'internal-link');
              if (base && !href.startsWith(`${base}/`) && href !== base) {
                // Authored raw HTML links are normalized to the base as well.
                node.properties.href = `${base}${href}`;
              }
            }
          }
        }

        if (node.tagName === 'img') {
          node.properties ??= {};
          node.properties.loading = 'lazy';
          node.properties.decoding = 'async';
          if (!node.properties.alt && node.properties.alt !== '') {
            node.properties.alt = '';
          }
        }

        if (node.tagName === 'p') convertImageParagraph(node);
      }

      if (Array.isArray(node.children)) {
        /** @type {any[]} */
        const nextChildren = [];
        for (const child of node.children) {
          if (child && child.type === 'element') {
            visit(child);
            if (child.tagName === 'table') {
              nextChildren.push(wrapTable(child));
              continue;
            }
          }
          nextChildren.push(child);
        }
        node.children = nextChildren;
      }
    };

    visit(tree);
  };
}
