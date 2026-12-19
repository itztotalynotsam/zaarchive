export interface CategoryManifest {
  id: string;
  title: string;
  description: string;
  order: number;
  glyph: string;
  featured: boolean;
}

export interface CategoryNode extends CategoryManifest {
  parentId: string | null;
  pathTitles: string[];
  depth: number;
  children: CategoryNode[];
  directCount: number;
  articleCount: number;
}

export interface CategoryTree {
  roots: CategoryNode[];
  flat: CategoryNode[];
  byId: Map<string, CategoryNode>;
}

function compareCategories(
  a: Pick<CategoryManifest, 'order' | 'title'>,
  b: Pick<CategoryManifest, 'order' | 'title'>,
): number {
  return a.order - b.order || a.title.localeCompare(b.title, 'en');
}

function parentOf(id: string): string | null {
  const index = id.lastIndexOf('/');
  return index === -1 ? null : id.slice(0, index);
}

/**
 * Build a nested category tree from flat manifest records.
 * IDs are slash-delimited paths: "telecommunications/mobile-networks".
 * Article counts include articles in descendants.
 */
export function buildCategoryTree(
  manifests: CategoryManifest[],
  articleCategoryIds: string[],
): CategoryTree {
  const byId = new Map<string, CategoryNode>();

  for (const manifest of manifests) {
    if (byId.has(manifest.id)) {
      throw new Error(`Duplicate category ID "${manifest.id}".`);
    }
    byId.set(manifest.id, {
      ...manifest,
      parentId: parentOf(manifest.id),
      pathTitles: [],
      depth: 0,
      children: [],
      directCount: 0,
      articleCount: 0,
    });
  }

  for (const node of byId.values()) {
    if (node.parentId !== null) {
      const parent = byId.get(node.parentId);
      if (!parent) {
        throw new Error(
          `Category "${node.id}" has no parent manifest. Add "${node.parentId}.yaml" or move the category to the top level.`,
        );
      }
      parent.children.push(node);
    }
  }

  for (const node of byId.values()) {
    const chain: CategoryNode[] = [];
    let current: CategoryNode | undefined = node;
    while (current) {
      chain.unshift(current);
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
    node.depth = chain.length - 1;
    node.pathTitles = chain.map((item) => item.title);
  }

  for (const categoryId of articleCategoryIds) {
    const node = byId.get(categoryId);
    if (!node) {
      throw new Error(
        `Article references unknown category "${categoryId}". Add a matching category manifest under src/content/categories/.`,
      );
    }
    node.directCount += 1;
    let current: CategoryNode | undefined = node;
    while (current) {
      // The node itself and every ancestor receive one aggregate count.
      current.articleCount += 1;
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
  }

  function sortBranch(nodes: CategoryNode[]) {
    nodes.sort(compareCategories);
    for (const node of nodes) sortBranch(node.children);
  }

  const roots: CategoryNode[] = [...byId.values()].filter((node) => node.parentId === null);
  sortBranch(roots);

  const flat: CategoryNode[] = [];
  const collect = (nodes: CategoryNode[]) => {
    for (const node of nodes) {
      flat.push(node);
      collect(node.children);
    }
  };
  collect(roots);

  return { roots, flat, byId };
}

/** Return the ancestor chain for a category, excluding the category itself. */
export function categoryAncestors(tree: CategoryTree, id: string): CategoryNode[] {
  const node = tree.byId.get(id);
  if (!node) return [];
  const ancestors: CategoryNode[] = [];
  let currentId = node.parentId;
  while (currentId) {
    const parent = tree.byId.get(currentId);
    if (!parent) break;
    ancestors.unshift(parent);
    currentId = parent.parentId;
  }
  return ancestors;
}

export function isInCategory(node: CategoryNode, categoryId: string): boolean {
  return node.id === categoryId || node.id.startsWith(`${categoryId}/`);
}

export function compareByOrder(
  a: Pick<CategoryManifest, 'order' | 'title'>,
  b: Pick<CategoryManifest, 'order' | 'title'>,
): number {
  return compareCategories(a, b);
}

/** Popular top-level categories: article count first, then curated order. */
export function rankPopularCategories(tree: CategoryTree, limit = 6): CategoryNode[] {
  return [...tree.roots]
    .sort((a, b) => b.articleCount - a.articleCount || compareCategories(a, b))
    .slice(0, limit);
}
