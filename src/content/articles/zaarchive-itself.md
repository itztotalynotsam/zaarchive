---
title: "ZAARCHIVE Itself"
description: "How this independent knowledge repository is built: Markdown, Astro, static generation, local-first search and a Wikipedia fallback."
category: "software-projects"
tags:
  - Meta
  - Astro
  - Static Sites
  - Search
  - Architecture
type: "documentation"
created: "2026-12-12"
updated: "2026-12-18"
related:
  - retrieval-augmented-generation
  - digital-preservation
  - why-i-built-zaarchive
infobox:
  title: "ZAARCHIVE — technical sheet"
  fields:
    - label: "Type"
      value: "Independent knowledge repository"
    - label: "Generator"
      value: "Astro with static output"
    - label: "Content"
      value: "Markdown with YAML frontmatter"
    - label: "Search"
      value: "Build-time MiniSearch index"
    - label: "Host"
      value: "GitHub Pages at /zaarchive/"
    - label: "Backend"
      value: "None"
references:
  - title: "Astro documentation"
    url: "https://docs.astro.build/"
    publisher: "Astro"
    accessed: "2026-12-18"
  - title: "GitHub Pages documentation"
    url: "https://docs.github.com/en/pages"
    publisher: "GitHub"
    accessed: "2026-12-18"
  - title: "MediaWiki API: Search"
    url: "https://www.mediawiki.org/wiki/API:Search"
    publisher: "MediaWiki"
    accessed: "2026-12-18"
  - title: "The llms.txt proposal"
    url: "https://llmstxt.org/"
    publisher: "Answer.AI"
    accessed: "2026-12-18"
---

ZAARCHIVE is a website that tries to stay simple where it can. Articles are plain Markdown files. A build step reads them, checks their links and metadata, and emits ordinary HTML files. There is no database, no login and no server process running between requests. That constraint shapes nearly every other decision in the project.

This page documents the system itself. It is meant both as a reference for visitors curious about how the archive works and as a practical map for whoever adds the next article.

## Design goals

The project began with a short brief: build an independent, expandable personal encyclopedia with its own identity. That translated into five engineering goals:

1. **Content outlives presentation.** Markdown files in a Git repository remain readable even if the site framework disappears.
2. **Adding an article is just adding a file.** Homepages, category pages, feeds and indexes are derived automatically.
3. **No backend, no paid APIs.** Hosting must work on GitHub Pages.
4. **Local knowledge comes first.** Search checks ZAARCHIVE before suggesting Wikipedia.
5. **Machines are welcome.** Static HTML, raw Markdown and JSON indexes are all first-class endpoints.

The visual side has its own goal: a dark, calm, aurora-lit archive that feels like a place to read, not a dashboard to operate.

## The build pipeline

![ZAARCHIVE build pipeline diagram. Markdown and YAML sources are validated into an archive model, which produces static HTML pages and open data files.](../../assets/images/zaarchive-pipeline.webp "The ZAARCHIVE pipeline: authored Markdown and YAML become a validated archive model, then static pages and open indexes. The real pipeline runs entirely at build time.")

```yaml
# src/content/articles/example.md (frontmatter)
title: "Example Article"
description: "A short description used in cards and search."
category: "random"
tags: [Example, Markdown]
type: "article"
created: "2026-12-18"
updated: "2026-12-18"
related: [another-article-slug]
```

Astro's content collections parse each Markdown file and validate its frontmatter with a schema. Category manifests are plain YAML files in a nested folder. From those inputs, `src/lib/archive.ts` builds one in-memory archive object containing published articles, lore records, the category tree, backlinks and graph edges. Every page reads from that object, so the homepage cannot disagree with the category index.

```ts
// Simplified shape of a generated page's data
const archive = await getArchive();
const article = archive.articlesBySlug.get(slug);
const related = getRelatedArticles(archive, article);
const backlinks = getBacklinks(archive, `article:${article.slug}`);
```

If a related slug does not exist, a category manifest is missing or a Markdown link points at a nonexistent article, the build stops with a message naming the file and the bad reference. Broken links are cheaper to fix before deployment.

## Rendering an article

Markdown supports the things a proper encyclopedia needs:

- headings and subheadings, which become a table of contents;
- tables, wrapped in a keyboard-focusable scroll region on narrow screens;
- images with captions;
- syntax-highlighted code blocks with copy buttons;
- internal links, external references and structured citations.

Syntax highlighting happens at build time with Shiki, so the browser does not download a highlighter. Local images pass through Astro's image pipeline. Article pages are static HTML; their small enhancement script only adds conveniences such as code-copy buttons.

### Internal links and backlinks

Authors link to other archive entries with ordinary Markdown links:

```md
See [Orange Slovakia](/articles/orange-slovakia/) for the local case study.
```

A remark plugin prefixes `/zaarchive` to root-relative links during the build. The archive loader separately scans these links to validate targets and compute backlinks. A link from article A to article B appears as a graph edge and puts A in B's **Referenced by** list.

## Categories without hardcoding

Categories are not stored in a TypeScript enum or repeated in navigation components. Each category is a YAML manifest whose path defines its identity:

```text
src/content/categories/
  science.yaml
  science/
    atmospheric-science.yaml
```

The second file automatically becomes the child of `science`, with the ID `science/atmospheric-science` and URL `/categories/science/atmospheric-science/`. Article counts roll up to parents. Top-level category cards are sorted by article count and then curated order.

This means the initial set of categories — technology, telecommunications, AI, software, hardware, science, research, geography, history, internet culture, personal notes, fictional lore and random — are only the starting shelf. None of them is special to the code.

## Search and the Wikipedia fallback

Local search uses a serialized [MiniSearch](https://github.com/lucaong/minisearch) index generated during the build. The index contains titles, descriptions, tags, categories and plain-text bodies. On the search page, the browser loads the index and queries it directly; there is no search server.

The query parser supports field qualifiers:

```text
tag:slovakia
category:"Internet Folklore"
tag:"internet folklore" egg
```

If local results exist, they are shown first. If there are none, the search page calls the official MediaWiki Search API on Wikipedia. Results are clearly marked as external, open in a new tab, and are never merged into ZAARCHIVE's own index. The same path is used when a visitor explicitly asks to search Wikipedia even if local results exist.

### Static generation and the fallback

The fallback is a deliberate exception to the no-runtime-API rule. Wikipedia is optional: if its API is unavailable, local search and all archive pages continue to work. The request goes from the visitor's browser to Wikipedia, not through any ZAARCHIVE server.

## Built for people and machines

Several outputs are generated alongside the human-facing pages:

| Output | Purpose |
| --- | --- |
| `/llms.txt` | A compact guide to the archive for AI systems |
| `/archive-index.json` | Structured metadata for every published entry and category |
| `/search-index.json` | Serialized local search index |
| `/graph.json` | Nodes and typed edges for backlinks and future visual exploration |
| `/sitemap.xml` | Canonical URLs for search engines |
| Raw `.md` routes | Original Markdown source for each article and lore record |

Because all essential content is in static HTML, a visitor or crawler never needs JavaScript to read an article, browse categories or follow links. JavaScript enhances search, navigation ergonomics and the aurora animation.

## What is deliberately missing

ZAARCHIVE has no comment system, no analytics and no user accounts. It does not have a visual graph explorer or lore editor yet. Those omissions are features of the first release: a small, dependable foundation is easier to extend than a pile of half-finished services. The [lore system](/lore/) already uses separate content, URLs and visual labels, and the graph data is ready for a future explorer.

If you want to add something, start with the [contribution guide](/contribute/). A new Markdown file is enough.
