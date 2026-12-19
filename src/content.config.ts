import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { articleSchema, blogSchema, loreSchema } from './lib/schemas';

/** Article URL slugs are their filenames, regardless of folder organization. */
function articleId({ entry }: { entry: string }) {
  const normalized = entry.replace(/\\/g, '/');
  const filename = normalized.split('/').pop() ?? normalized;
  return filename.replace(/\.md$/i, '');
}

const articles = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/articles',
    generateId: articleId,
  }),
  schema: articleSchema,
});

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\\/g, '/').replace(/\.md$/i, ''),
  }),
  schema: blogSchema,
});

/** Lore IDs are "<universe>/<slug>" and map directly to lore URLs. */
const lore = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/lore',
    generateId: ({ entry }) => entry.replace(/\\/g, '/').replace(/\.md$/i, ''),
  }),
  schema: loreSchema,
});

export const collections = { articles, blog, lore };
