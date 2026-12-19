# Authoring ZAARCHIVE

Everything in ZAARCHIVE is plain Markdown and YAML stored in this repository. There is no CMS, database or admin interface: you add a file, run the build, and the page, search entry, graph node, raw Markdown twin and machine-readable index are generated for you.

This guide covers every content type, the rules the build enforces, and how to check your work before opening a pull request.

## Contents

1. [Quick start](#quick-start)
2. [Where content lives](#where-content-lives)
3. [Writing an article](#writing-an-article)
4. [Markdown features](#markdown-features)
5. [Links and validation](#links-and-validation)
6. [Images and illustrations](#images-and-illustrations)
7. [Categories](#categories)
8. [Fictional universes and lore records](#fictional-universes-and-lore-records)
9. [Drafts, ordering and dates](#drafts-ordering-and-dates)
10. [What is generated automatically](#what-is-generated-automatically)
11. [Checks, tests and troubleshooting](#checks-tests-and-troubleshooting)
12. [Changing the site URL or base path](#changing-the-site-url-or-base-path)

---

## Quick start

```bash
npm ci
npm run dev      # http://localhost:4321/zaarchive/ — drafts are visible in dev
```

Create `src/content/articles/my-new-topic.md`, add a category (and optionally tags, an infobox and references) with this frontmatter:

```md
---
title: "My New Topic"
description: "One or two sentences that explain why this record belongs in the archive."
category: "random"
tags: [Example, Markdown]
type: "article"
created: "2026-12-18"
updated: "2026-12-18"
---

Opening paragraph with a [related record](/articles/orange-slovakia/).

## First section

Body text.
```

The article appears at `/zaarchive/articles/my-new-topic/` with a raw twin at `/zaarchive/articles/my-new-topic.md`.

Before committing, run the full gate:

```bash
npm run build          # type checks, schemas, cross-file validation, static output
npm run verify:links   # links, assets, fragments, base paths, machine-readable endpoints
npm test               # unit tests (not required for content-only changes, but quick)
npm run test:e2e       # needs a build; Playwright end-to-end and accessibility tests
```

Content errors stop `npm run build` with a message prefixed `[ZAARCHIVE content]`.

## Where content lives

| Content | Location | Output URL |
| --- | --- | --- |
| Articles | `src/content/articles/<slug>.md` (folders are allowed; the filename is the slug) | `/articles/<slug>/` and `/articles/<slug>.md` |
| Categories | `src/content/categories/<path>.yaml` (folder path = category ID) | `/categories/<path>/` |
| Universe manifests | `src/content/universes/<universe>.yaml` | `/lore/<universe>/` |
| Lore records | `src/content/lore/<universe>/<slug>.md` | `/lore/<universe>/<slug>/` and `/lore/<universe>/<slug>.md` |
| Content images | `src/assets/images/` | Optimised by Astro at build time |
| Static files | `public/` | Served from the site root under `/zaarchive/` |

**Slugs** are lowercase kebab-case: `[a-z0-9]+` separated by single hyphens (`my-new-topic`, `5g-sa`). The article filename is its permanent URL slug, so avoid renaming published files. Article filenames must be unique across the whole collection, even if they live in different folders.

## Writing an article

Articles live in `src/content/articles/` and use this frontmatter schema (unknown keys are rejected):

| Field | Required | Rules |
| --- | --- | --- |
| `title` | yes | 2–120 characters. |
| `description` | yes | 20–360 characters. Used in cards, meta descriptions, search and indexes. |
| `category` | yes | A category ID such as `telecommunications` or `telecommunications/mobile-networks`. The manifest must exist. |
| `tags` | yes | 1–12 non-empty strings, each up to 40 characters. Tags are case-insensitive for matching and link to `tag:"…"` searches. |
| `type` | no | One of `article` (default), `documentation`, `research`, `note`. Drives badges, filters and the "recently updated documentation" shelf. |
| `created` | yes | ISO date `YYYY-MM-DD`. |
| `updated` | yes | ISO date `YYYY-MM-DD`; must not be earlier than `created`. |
| `related` | no | Array of article slugs (default `[]`). Each must exist; self-references are rejected. |
| `featured` | no | Boolean (default `false`). Featured articles appear on the homepage. |
| `featuredOrder` | no | Non-negative integer that orders featured articles. |
| `draft` | no | Boolean (default `false`). Drafts are shown in `npm run dev` only and are excluded from production builds. |
| `infobox` | no | Object: `title?`, `image?`, `imageAlt?` (required when `image` is set), `caption?`, `fields` (array of `{ label, value }`). |
| `references` | no | Array of sources, shown at the end of the article. |

### Reference fields

Each entry in `references` supports:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Title of the source. |
| `url` | no | Must be a valid `http://` or `https://` URL. External reference links open in a new tab with `rel="noopener noreferrer"`. |
| `author` | no | Author or organisation. |
| `publisher` | no | Publication or site. |
| `date` | no | Free-text date (for example `2026-05-01` or `2025`). |
| `accessed` | no | ISO date `YYYY-MM-DD`. |
| `note` | no | Short annotation, e.g. "In-universe source. Fictional." |

### Full example

```md
---
title: "The Egg That Broke the Internet"
description: "How a single Instagram post became the most-liked photo on the platform — and a case study in record-keeping for viral moments."
category: "internet-culture-lore"
tags: [Internet Folklore, Social Media, Records, 2019]
type: "article"
created: "2026-12-10"
updated: "2026-12-18"
featured: true
featuredOrder: 5
related:
  - the-dress-that-divided-the-internet
  - why-i-built-zaarchive
infobox:
  title: "The egg post"
  image: "network-topology.webp"
  imageAlt: "Stylised illustration of a network."
  caption: "Illustration for ZAARCHIVE."
  fields:
    - label: "Posted"
      value: "4 January 2019"
    - label: "Platform"
      value: "Instagram"
    - label: "Record"
      value: "Most-liked photo (2019–2022)"
references:
  - title: "Example source"
    url: "https://example.org/source"
    publisher: "Example Publisher"
    accessed: "2026-12-18"
---

Opening paragraphs go here. The first `##` heading and every `###` below it
automatically build the table of contents in the article sidebar.
```

## Markdown features

Articles and lore records use standard Markdown processed by Astro's unified pipeline with two custom plugins.

### Headings and table of contents

Use `##` for main sections and `###` for subsections. The build generates:

- a sticky table of contents in the article sidebar on desktop, and a collapsed `<details>` menu on smaller screens;
- stable heading anchors (hover over a heading for its `#` link);
- entries in the search index and backlink graph.

Do not write a manual table of contents. An `## See also` section with internal links is a useful convention for related reading.

### Tables

Use GitHub-flavoured Markdown pipe tables. Each table is automatically wrapped in a keyboard-focusable, horizontally scrollable region, so wide tables remain usable on phones.

```md
| Network | Launch | Notes |
| --- | --- | --- |
| 5G NSA | 2018 | Anchored to existing 4G core |
| 5G SA | 2022 | Standalone core |
```

### Code blocks

Fenced code blocks are syntax-highlighted at build time (Shiki, dark theme) and receive a "Copy" button in the browser. Always specify a language when possible:

````md
```ts
export const answer = 42;
```
````

### Images and captions

Place image files in `src/assets/images/`. In the Markdown body, reference them relative to the article file (two folders up reaches `src/assets/images/`):

```md
![Diagram of the build pipeline.](../../assets/images/zaarchive-pipeline.webp "Optional caption shown under the image.")
```

- The bracketed text is the alternative text and must describe the image.
- If a standalone image has a Markdown title (`"…"`), it becomes a `<figure>` with a `<figcaption>`.
- Images are lazy-loaded and given async decoding automatically.

### Blockquotes, lists and emphasis

Standard Markdown works as expected. A blockquote immediately after an opening paragraph is used for in-universe quotations in lore records; see any Halcyon Reach record for the pattern.

### What not to hand-write

- **No raw `<figure>`, `<table>` wrappers or TOC markup** — the plugins add them.
- **No base path in links** — write `/articles/...`, never `/zaarchive/articles/...` (see below).
- **No `<script>` or remote embeds** — the site is static, privacy-respecting and does not load third-party resources. Link to external material instead.

## Links and validation

### Internal links

Authors write internal links **without** the deployment base:

```md
See [Orange Slovakia](/articles/orange-slovakia/) and the
[Mobile Networks category](/categories/telecommunications/mobile-networks/).
```

A remark plugin prefixes `siteConfig.base` (`/zaarchive`) at build time, and the same authored path is used for backlink extraction and validation.

At build time, every root-relative Markdown link is checked against the archive. The build fails if a link points to:

- an article slug that does not exist (`/articles/missing/`);
- a lore record or universe that does not exist (`/lore/<universe>/<slug>/`, `/lore/<universe>/`);
- a category whose manifest does not exist;
- an unrecognised route (allowed static roots are `/`, `/articles/`, `/categories/`, `/lore/`, `/search/`, `/contribute/`).

Links inside fenced code blocks and inline code are ignored. External `http(s)` links, `mailto:` links and pure `#fragment` links are not validated by the build; `npm run verify:links` additionally checks every rendered internal link, asset, fragment ID and base prefix in `dist/`.

For anchors in the same page or another page, remember that fragments are re-checked against generated heading IDs by `npm run verify:links`, so a broken `#heading` fails the link check.

### External links and references

External links in the body and in `references` are enhanced automatically: they gain `target="_blank"`, `rel="noopener noreferrer"`, an external-link icon/class and a screen-reader hint. Prefer citing sources in the `references` block rather than scattering bare URLs in the prose.

### Site links outside Markdown

Components and pages use the helpers in `src/lib/url.ts` (`withBase`, `absoluteUrl`, `articleUrl`, `categoryUrl`, `loreUrl`, `searchUrl`, `tagSearchPath`). Use those rather than string-concatenating `/zaarchive` so the base path stays in one place.

## Images and illustrations

- **Content images** go in `src/assets/images/`. Reference them from an article's `infobox.image`, a universe manifest's `image`, or a Markdown body image as shown above. Astro processes them into optimised, hashed WebP/AVIF variants with intrinsic dimensions.
- **Infobox and universe images require alt text.** The build rejects an infobox or universe manifest that sets `image` without `imageAlt`, and rejects any `image` filename that does not exist in `src/assets/images/`. Set `caption` on universe images so readers know the illustration is part of the fictional world.
- Keep SVG illustrations free of scripts and external references.
- The sample artwork in `src/assets/images/` and `public/og-default.png` is original and generated by `node scripts/generate-assets.mjs` (uses `sharp`). Re-run it only if you are changing the generated illustrations.
- Static, unhashed files such as `public/favicon.svg` and `public/og-default.png` are served from `/zaarchive/<file>`.

Image file names referenced in frontmatter are plain filenames inside `src/assets/images/` (for example `"halcyon-reach-map.webp"`, not a path). The build checks that the file exists.

## Categories

Categories are data, not code. Each category is a YAML manifest under `src/content/categories/`, and **the file's path is its ID and URL**:

```text
src/content/categories/telecommunications.yaml
  → ID "telecommunications" → /categories/telecommunications/

src/content/categories/telecommunications/mobile-networks.yaml
  → ID "telecommunications/mobile-networks" → /categories/telecommunications/mobile-networks/
```

Manifest fields:

| Field | Required | Rules |
| --- | --- | --- |
| `title` | yes | 2–80 characters. Shown in navigation, cards, breadcrumbs and category search qualifiers. |
| `description` | yes | 12–300 characters. |
| `order` | no | Integer, default `100`. Lower values sort first among siblings. |
| `glyph` | no | 1–5 character ASCII badge, default `//`. |
| `featured` | no | Boolean, default `false`. Featured categories can be highlighted on the homepage. |

Rules enforced by the build:

- Nested categories need a parent manifest. `telecommunications/mobile-networks.yaml` requires `telecommunications.yaml` to exist. Add or remove nesting by moving files; nothing in the UI hardcodes the tree.
- Category IDs are lowercase path segments (`telecommunications/mobile-networks`), matching the folder structure.
- Articles choose their most specific category via `category:`. Counts roll up: a parent category shows articles assigned to it plus all articles in descendants.
- Every category gets a page even if it has no direct articles yet; empty shelves show a friendly message and links to nearby content.
- The category directory (`/categories/`), homepage popular categories, breadcrumbs, article category badges, search qualifiers, `graph.json` and `archive-index.json` all read from these manifests.

**Fictional Lore is a special-purpose real-world category.** Use the article category `fictional-lore` (title "Fictional Lore") only for non-fiction *about* fiction — histories, criticism, worldbuilding guides. Invented characters, places and events belong in the separate `/lore/` namespace described below.

## Fictional universes and lore records

Fictional material never mixes with real-world articles. It lives in its own namespace (`/lore/<universe>/<slug>/`), carries a visible **Fictional record** banner on pages and cards, and is excluded from article counts, article filters and article category shelves.

### Universe manifest

`src/content/universes/<universe>.yaml`:

| Field | Required | Rules |
| --- | --- | --- |
| `id` | yes | Lowercase kebab-case slug. Must match the filename. |
| `name` | yes | 2–80 characters. |
| `tagline` | yes | 4–180 characters. |
| `description` | yes | 20–500 characters. |
| `glyph` | no | 1–5 characters, default `UNI`. |
| `order` | no | Integer, default `100`. |
| `image` | no | Filename in `src/assets/images/`. |
| `imageAlt` | no | Required when `image` is set; must describe the illustration. |
| `caption` | no | Caption under the universe illustration. |

```yaml
# src/content/universes/the-halcyon-reach.yaml
id: the-halcyon-reach
name: The Halcyon Reach
tagline: A scattered archipelago where maps remember what people forget.
description: The Halcyon Reach is an original fictional setting of island city-states, lantern-driven navigation and a slow cosmic dimming.
glyph: "HR"
order: 10
image: "halcyon-reach-map.webp"
imageAlt: "Stylized fictional chart of The Halcyon Reach showing six invented islands."
caption: "Every place shown is invented for ZAARCHIVE."
```

The universe page aggregates every member record's `timeline` into one chronological timeline and groups records by entity type.

### Lore record

`src/content/lore/<universe>/<slug>.md`. The file must live in the folder of its universe, and `universe` in frontmatter must match that folder name.

In addition to the shared fields (`title`, `description`, `tags`, `created`, `updated`, `related`, `draft`, `infobox`, `references` — same rules as articles), a lore record has:

| Field | Required | Rules |
| --- | --- | --- |
| `universe` | yes | Universe ID; must equal the directory name. |
| `entityType` | no | One of `character` (default order first), `organization`, `location`, `event`, `timeline`, `item`, `concept`, `other`. |
| `aliases` | no | Alternative names. Indexed for local search (for example `"The Left-Handed Cartographer"` finds Mara Venn) and shown in the infobox. |
| `relationships` | no | Array of `{ target, type, description? }`. `target` is a lore slug **in the same universe**; `type` is a short label ("Member of", "Charted", "Sister of"); `description` up to 240 characters. Self-targets are rejected. |
| `timeline` | no | Array of `{ date, title, description?, entry? }`. `date` is a free-text in-universe date ("312 LC"); `title` and optional `description` up to 160/500 characters; `entry` optionally links the event to another lore slug in the same universe. |

`related` on lore records lists **lore slugs in the same universe** (not article slugs).

```md
---
title: "Mara Venn"
description: "A lantern cartographer of the Halcyon Reach who believes the Glass Tides remember every route ever charted across them."
universe: "the-halcyon-reach"
entityType: "character"
aliases:
  - "The Left-Handed Cartographer"
tags: [Character, Cartography]
created: "2026-12-16"
updated: "2026-12-18"
related:
  - lantern-cartographers
relationships:
  - target: lantern-cartographers
    type: "Member of"
    description: "A junior fellow of the guild."
timeline:
  - date: "312 LC"
    title: "Born on Vesper Cay"
    description: "Second daughter of a harbour pilot and a sailmaker."
  - date: "328 LC"
    title: "Entered the Reading Room"
    entry: "lantern-cartographers"
infobox:
  title: "Mara Venn"
  fields:
    - label: "Home"
      value: "Vesper Cay, the Halcyon Reach"
references:
  - title: "Night Ledger of Vesper Cay"
    publisher: "The Reading Room, Vesper Cay"
    note: "In-universe source. Fictional."
---

Body text. Lore-to-lore links use full lore paths:
[The Glass Tides](/lore/the-halcyon-reach/glass-tides/).
```

Conventions for fictional sources: mark invented references with `note: "In-universe source. Fictional."` and omit `url`. Real sources about a fictional work use normal URLs.

Lore records are indexed in local search (title, description, aliases, tags, body, relationships and timeline text) and in `archive-index.json` and `graph.json`. Cross-universe links in `related`, `relationships` or `timeline.entry` are not allowed.

## Drafts, ordering and dates

- **Drafts:** set `draft: true` to keep a record visible in `npm run dev` while hidden from `npm run build`, search, indexes, sitemap, graph and backlinks. A draft may link to published content, but published content must not link to, relate to, or mention a draft slug in `related`/`relationships`/`timeline.entry` — the production build fails because those references would be unresolved.
- **Dates:** `created` and `updated` are required ISO dates (`YYYY-MM-DD`). `updated` must not precede `created`. `updated` controls "recently updated documentation" and "recently updated" ordering; `created` controls "recently added". Bump `updated` whenever you change an article meaningfully.
- **Featured:** homepage featured articles come from `featured: true` articles, ordered by `featuredOrder` (ascending, unset last) and then recency. Keep the list short (4–6 works well).
- **Popular categories:** derived at build time from top-level categories, ranked by article count (including descendants) then `order`. There is no hardcoded list.

## What is generated automatically

Adding or editing one Markdown/YAML file updates all of the following on the next build:

- The HTML page, canonical link, Open Graph/Twitter metadata and JSON-LD (`Article`, `BreadcrumbList`, `WebSite`, `DefinedTermSet`/`CollectionPage` where applicable).
- A raw Markdown twin at `/articles/<slug>.md` or `/lore/<universe>/<slug>.md`.
- Search-index documents in `/zaarchive/search-index.json` (article or lore title, description, tags, category/entity labels, plain-text body, aliases, timeline).
- Backlinks: every internal link from one record to another is collected, shown on the target page and emitted in `/zaarchive/graph.json` along with `related`, `relationship` and `category-membership` edges.
- `/zaarchive/archive-index.json` (stats, articles, lore, categories, universes, backlinks, site URLs) and `/zaarchive/llms.txt` (compact Markdown map for agents).
- `/zaarchive/sitemap.xml` (canonical URLs, 404 excluded) — `robots.txt` points at it.
- Homepage stats, popular categories, featured articles, recently added and recently updated documentation.
- Category counts and listings; universe timelines and entity groups.

Nothing else needs to be edited by hand. In particular, do not add categories to components or search lists manually.

## Checks, tests and troubleshooting

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server at `http://localhost:4321/zaarchive/` with drafts visible. |
| `npm run check` | `astro check` (TypeScript/Astro diagnostics). |
| `npm run build` | Type check + production build into `dist/`. Fails on any content validation error. |
| `npm run preview` | Serves `dist/` under `/zaarchive/` at `http://localhost:4321/zaarchive/`. |
| `npm run verify:links` | Offline validator over `dist/`: internal links, assets, fragments, base paths, canonical URLs, external-link safety, raw Markdown files, sitemap/robots/llms/JSON endpoints, localhost leakage. |
| `npm test` | Vitest unit tests for search, Markdown plugins, link extraction, text helpers and category tree building. |
| `npm run test:e2e` | Playwright end-to-end and axe-core accessibility tests against `npm run preview` (starts it automatically if needed). Run `npm run build` first. Wikipedia requests are mocked. |

### Common build errors

| Message (abridged) | Fix |
| --- | --- |
| `Article references unknown category "…"` | Create `src/content/categories/<id>.yaml` (and parent manifests for nested IDs) or correct `category`. |
| `Category "a/b" has no parent manifest` | Add `src/content/categories/a.yaml` or move the child manifest to the top level. |
| `Article "x" has related entry "y", which does not exist` | Use an existing published article slug (or `draft: true` on both while drafting). |
| `Lore entry … must live at src/content/lore/<universe>/<slug>.md` | Lore files need exactly two path segments below `src/content/lore/`. |
| `… declares universe "x" but its folder is "y"` | Keep the frontmatter `universe` and the directory name identical. |
| `… belongs to unknown universe "x"` | Create `src/content/universes/x.yaml`. |
| `… links to missing article/lore entry/universe/category "…"` | Fix the link target or create the missing record. The message includes the source file and raw URL. |
| `… links to unrecognized internal route "…"` | Only archive routes are allowed; use an external URL for anything else. |
| `… references missing infobox image "x.webp"` | Put the file in `src/assets/images/` or fix the filename. |
| `An infobox image requires imageAlt text.` | Add meaningful `imageAlt`. |
| `… has an "updated" date … before its "created" date` | Correct the dates. |
| `Universe manifest … declares id "x". The filename and id must match.` | Rename the file or the `id`. |

After editing Markdown plugins, `astro.config.mjs` or `site.config.mjs`, clear cached content before a rebuild:

```powershell
Remove-Item -Recurse -Force .astro, node_modules/.astro -ErrorAction SilentlyContinue
npm run build
```

## Changing the site URL or base path

All URLs derive from `site.config.mjs`:

```js
export const siteConfig = {
  name: 'ZAARCHIVE',
  siteUrl: 'https://itztotalynotsam.github.io', // origin only, no path
  base: '/zaarchive',                           // use '' for a user/organisation site at the origin root
  repoUrl: 'https://github.com/itztotalynotsam/zaarchive',
  // …
};
```

- `siteUrl` is the **origin** (scheme + host). `absoluteUrl('/articles/x/')` combines it with `withBase()`, which appends `base`.
- Authored Markdown always stays base-less. `astro.config.mjs` passes `origin` and `base` to the remark/rehype plugins so rendered links, assets and external-link detection follow the config.
- Changing the base path changes every generated URL, canonical tag, JSON endpoint, `llms.txt`, sitemap, `robots.txt` and raw link. Run `npm run build && npm run verify:links && npm run test:e2e` afterwards.
- The end-to-end tests in `tests/e2e/` assert the `/zaarchive` base path through `tests/e2e/helpers.ts`; update that helper if you deploy to a different base. (The workflow file `.github/workflows/pages.yml` is base-agnostic.)
- For a custom domain, set `siteUrl` to the custom origin, adjust `base` as needed, and add the domain's `CNAME` file to `public/`.
