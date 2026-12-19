import { describe, expect, it } from 'vitest';
import {
  buildCategoryTree,
  categoryAncestors,
  compareByOrder,
  isInCategory,
  rankPopularCategories,
  type CategoryManifest,
} from '../../src/lib/categories';

const manifests: CategoryManifest[] = [
  { id: 'telecommunications', title: 'Telecommunications', description: 'Networks and operators.', order: 10, glyph: 'TEL', featured: true },
  { id: 'telecommunications/mobile-networks', title: 'Mobile Networks', description: 'Cellular standards and operators.', order: 11, glyph: 'MOB', featured: false },
  { id: 'telecommunications/mobile-networks/5g', title: '5G', description: 'Fifth generation networks.', order: 12, glyph: '5G', featured: false },
  { id: 'science', title: 'Science', description: 'Natural sciences.', order: 20, glyph: 'SCI', featured: true },
  { id: 'science/atmospheric-science', title: 'Atmospheric Science', description: 'Weather, climate and sky phenomena.', order: 21, glyph: 'ATM', featured: false },
  { id: 'random', title: 'Random', description: 'Curiosities and detours.', order: 90, glyph: 'RND', featured: false },
];

describe('buildCategoryTree', () => {
  it('builds roots and nested children sorted by order', () => {
    const tree = buildCategoryTree(manifests, ['telecommunications/mobile-networks', 'random', 'telecommunications']);
    expect(tree.roots.map((node) => node.id)).toEqual(['telecommunications', 'science', 'random']);
    const telecom = tree.byId.get('telecommunications')!;
    expect(telecom.children.map((node) => node.id)).toEqual(['telecommunications/mobile-networks']);
    const mobile = tree.byId.get('telecommunications/mobile-networks')!;
    expect(mobile.children.map((node) => node.id)).toEqual(['telecommunications/mobile-networks/5g']);
    expect(mobile.parentId).toBe('telecommunications');
  });

  it('rolls article counts up through every ancestor', () => {
    const tree = buildCategoryTree(manifests, [
      'telecommunications',
      'telecommunications/mobile-networks',
      'telecommunications/mobile-networks',
      'science/atmospheric-science',
    ]);
    const telecom = tree.byId.get('telecommunications')!;
    const mobile = tree.byId.get('telecommunications/mobile-networks')!;
    const fiveG = tree.byId.get('telecommunications/mobile-networks/5g')!;
    const science = tree.byId.get('science')!;
    const atmosphere = tree.byId.get('science/atmospheric-science')!;
    expect(telecom.directCount).toBe(1);
    expect(telecom.articleCount).toBe(3);
    expect(mobile.directCount).toBe(2);
    expect(mobile.articleCount).toBe(2);
    expect(fiveG.articleCount).toBe(0);
    expect(science.articleCount).toBe(1);
    expect(atmosphere.articleCount).toBe(1);
  });

  it('computes depth and full title paths', () => {
    const tree = buildCategoryTree(manifests, []);
    const fiveG = tree.byId.get('telecommunications/mobile-networks/5g')!;
    expect(fiveG.depth).toBe(2);
    expect(fiveG.pathTitles).toEqual(['Telecommunications', 'Mobile Networks', '5G']);
    expect(tree.byId.get('random')!.depth).toBe(0);
  });

  it('flattens the tree in depth-first order', () => {
    const tree = buildCategoryTree(manifests, []);
    expect(tree.flat.map((node) => node.id)).toEqual([
      'telecommunications',
      'telecommunications/mobile-networks',
      'telecommunications/mobile-networks/5g',
      'science',
      'science/atmospheric-science',
      'random',
    ]);
  });

  it('rejects an article filed under an unknown category', () => {
    expect(() => buildCategoryTree(manifests, ['telecommunications/satellites'])).toThrow(
      /unknown category "telecommunications\/satellites"/,
    );
  });

  it('rejects a nested category whose parent manifest is missing', () => {
    const orphan: CategoryManifest = {
      id: 'ghosts/hauntings',
      title: 'Hauntings',
      description: 'Nested without a parent.',
      order: 1,
      glyph: 'GH',
      featured: false,
    };
    expect(() => buildCategoryTree([orphan], [])).toThrow(/has no parent manifest/);
  });

  it('rejects duplicate category IDs', () => {
    expect(() => buildCategoryTree([manifests[0], { ...manifests[0] }], [])).toThrow(/Duplicate category ID/);
  });
});

describe('category helpers', () => {
  const tree = buildCategoryTree(manifests, [
    'telecommunications/mobile-networks',
    'telecommunications/mobile-networks',
    'science/atmospheric-science',
    'random',
    'random',
    'random',
  ]);

  it('returns ancestors from root to parent, excluding the node', () => {
    expect(categoryAncestors(tree, 'telecommunications/mobile-networks/5g').map((node) => node.id)).toEqual([
      'telecommunications',
      'telecommunications/mobile-networks',
    ]);
    expect(categoryAncestors(tree, 'telecommunications')).toEqual([]);
    expect(categoryAncestors(tree, 'missing')).toEqual([]);
  });

  it('checks branch membership', () => {
    const fiveG = tree.byId.get('telecommunications/mobile-networks/5g')!;
    expect(isInCategory(fiveG, 'telecommunications')).toBe(true);
    expect(isInCategory(fiveG, 'telecommunications/mobile-networks')).toBe(true);
    expect(isInCategory(fiveG, 'telecommunications/mobile-networks/5g')).toBe(true);
    expect(isInCategory(fiveG, 'telecommunicationsx')).toBe(false);
    expect(isInCategory(tree.byId.get('random')!, 'telecommunications')).toBe(false);
  });

  it('ranks top-level categories by article count and then order', () => {
    const popular = rankPopularCategories(tree, 2);
    expect(popular.map((node) => node.id)).toEqual(['random', 'telecommunications']);
    expect(rankPopularCategories(tree, 10).map((node) => node.id)).toEqual([
      'random',
      'telecommunications',
      'science',
    ]);
  });

  it('sorts categories by order and title', () => {
    const sorted = [...manifests].sort(compareByOrder);
    expect(sorted[0].id).toBe('telecommunications');
    expect(compareByOrder({ order: 5, title: 'B' }, { order: 5, title: 'A' })).toBeGreaterThan(0);
  });
});
