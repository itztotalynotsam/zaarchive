import { z } from 'astro/zod';

export const ARTICLE_TYPES = ['article', 'documentation', 'research', 'note'] as const;
export const LORE_ENTITY_TYPES = [
  'character',
  'organization',
  'location',
  'event',
  'timeline',
  'item',
  'concept',
  'other',
] as const;

export type ArticleType = (typeof ARTICLE_TYPES)[number];
export type LoreEntityType = (typeof LORE_ENTITY_TYPES)[number];

const slugPart = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const isoDateSchema = z
  .string()
  .regex(isoDatePattern, 'Use an ISO date in the form YYYY-MM-DD')
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), 'Invalid calendar date');

export const categoryIdSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/,
    'Use a lowercase category ID path such as "telecommunications" or "telecommunications/mobile-networks"',
  );

export const slugSchema = z.string().regex(slugPart, 'Use a lowercase kebab-case slug');

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export const referenceSchema = z.object({
  title: z.string().trim().min(1),
  url: z
    .string()
    .refine(isHttpUrl, 'Reference URLs must be valid URLs using http:// or https://')
    .optional(),
  author: z.string().trim().min(1).optional(),
  publisher: z.string().trim().min(1).optional(),
  date: z.string().trim().min(1).optional(),
  accessed: isoDateSchema.optional(),
  note: z.string().trim().min(1).optional(),
});

export const infoboxFieldSchema = z.object({
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

export const infoboxSchema = z
  .object({
    title: z.string().trim().min(1).optional(),
    image: z.string().trim().min(1).optional(),
    imageAlt: z.string().trim().min(1).optional(),
    caption: z.string().trim().min(1).optional(),
    fields: z.array(infoboxFieldSchema).default([]),
  })
  .superRefine((value, ctx) => {
    if (value.image && !value.imageAlt) {
      ctx.addIssue({
        code: 'custom',
        path: ['imageAlt'],
        message: 'An infobox image requires imageAlt text.',
      });
    }
  });

const sharedMetadata = {
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(20).max(360),
  tags: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
  created: isoDateSchema,
  updated: isoDateSchema,
  related: z.array(slugSchema).default([]),
  draft: z.boolean().default(false),
  infobox: infoboxSchema.optional(),
  references: z.array(referenceSchema).default([]),
};

export const articleSchema = z
  .object({
    ...sharedMetadata,
    category: categoryIdSchema,
    type: z.enum(ARTICLE_TYPES).default('article'),
    featured: z.boolean().default(false),
    featuredOrder: z.number().int().min(0).optional(),
  })
  .strict();

export const relationshipSchema = z.object({
  target: slugSchema,
  type: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(240).optional(),
});

export const timelineEntrySchema = z.object({
  date: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(500).optional(),
  entry: slugSchema.optional(),
});

export const loreSchema = z
  .object({
    ...sharedMetadata,
    universe: slugSchema,
    entityType: z.enum(LORE_ENTITY_TYPES).default('other'),
    aliases: z.array(z.string().trim().min(1).max(80)).default([]),
    relationships: z.array(relationshipSchema).default([]),
    timeline: z.array(timelineEntrySchema).default([]),
  })
  .strict();

export const blogSchema = z
  .object({
    ...sharedMetadata,
    draft: z.boolean().default(false),
  })
  .strict();

export const categoryManifestSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(12).max(300),
  order: z.number().int().default(100),
  glyph: z.string().trim().min(1).max(5).default('//'),
  featured: z.boolean().default(false),
});

export const universeManifestSchema = z
  .object({
    id: slugSchema,
    name: z.string().trim().min(2).max(80),
    tagline: z.string().trim().min(4).max(180),
    description: z.string().trim().min(20).max(500),
    glyph: z.string().trim().min(1).max(5).default('UNI'),
    order: z.number().int().default(100),
    image: z.string().trim().min(1).optional(),
    imageAlt: z.string().trim().min(1).optional(),
    caption: z.string().trim().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.image && !value.imageAlt) {
      ctx.addIssue({
        code: 'custom',
        path: ['imageAlt'],
        message: 'A universe image requires imageAlt text.',
      });
    }
  });
