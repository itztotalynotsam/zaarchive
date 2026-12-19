/**
 * Single source of truth for site-wide settings.
 * Imported by astro.config.mjs and by the application code.
 * @type {const}
 */
export const siteConfig = {
  name: 'ZAARCHIVE',
  shortName: 'ZA',
  tagline: 'Everything has a place in history.',
  description:
    'ZAARCHIVE is an independent, expandable knowledge repository for technology, telecommunications, science, internet folklore and fictional worlds.',
  siteUrl: 'https://itztotalynotsam.github.io',
  base: '/zaarchive',
  repoUrl: 'https://github.com/itztotalynotsam/zaarchive',
  author: 'ZAARCHIVE',
  locale: 'en',
  wikipedia: {
    language: 'en',
    label: 'Wikipedia',
    resultLimit: 5,
  },
  /** Build-time label for the footer and generated metadata. */
  buildYear: 2026,
};
