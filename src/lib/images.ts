import type { ImageMetadata } from 'astro';

const contentImages = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/images/*.{webp,png,jpg,jpeg,avif}',
  { eager: true },
);

/** Resolve an image filename from article frontmatter to an optimized Astro asset. */
export function getContentImage(filename?: string): ImageMetadata | undefined {
  if (!filename) return undefined;
  const key = `../assets/images/${filename.replace(/^\/+/, '')}`;
  return contentImages[key]?.default;
}
