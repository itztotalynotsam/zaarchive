// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { siteConfig } from './site.config.mjs';
import { remarkArchiveLinks } from './src/lib/markdown/links.mjs';
import { rehypeArchiveEnhance } from './src/lib/markdown/enhance.mjs';

export default defineConfig({
  site: siteConfig.siteUrl,
  base: siteConfig.base,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  markdown: {
    processor: unified({
      remarkPlugins: [[remarkArchiveLinks, { base: siteConfig.base }]],
      rehypePlugins: [
        [
          rehypeArchiveEnhance,
          { origin: `${siteConfig.siteUrl}${siteConfig.base}`, base: siteConfig.base },
        ],
      ],
      smartypants: true,
    }),
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
    },
  },
  devToolbar: {
    enabled: false,
  },
});
