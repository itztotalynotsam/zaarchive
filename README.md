# ZAARCHIVE

**Everything has a place in history.**

ZAARCHIVE is an independent, expandable knowledge archive for technology, telecommunications, science, computing, internet culture, history, and clearly labelled fictional worlds. It is designed to preserve useful information, document things worth remembering, and connect related topics in one searchable place.

**Live website:** https://itztotalynotsam.github.io/zaarchive/  
**Source code and contributions:** https://github.com/itztotalynotsam/zaarchive

ZAARCHIVE is a static website built with Astro, TypeScript, Markdown and CSS. Its content is stored in the repository as readable Markdown and YAML files.

---

## Explore the archive

ZAARCHIVE contains several kinds of material:

- **Articles** — researched, sourced entries about real-world topics, from mobile networks and satellite television to science, computing, history and internet culture.
- **Categories** — a nested, data-driven system for browsing related subjects.
- **Fictional lore** — a separate space for invented companies, people, places, events and universes. Fictional records are labelled so they are not confused with real-world history.
- **Reference data** — machine-readable indexes, a knowledge graph, raw Markdown versions and other resources for people and tools.

The archive changes as new material is added. For the current collection, browse the [website](https://itztotalynotsam.github.io/zaarchive/) or the content directories in `src/content/`.

### A few topics

The archive covers Slovak telecommunications and operators, mobile-network technology, spectrum, 5G, satellite television, internet infrastructure, science, digital culture, computing, historical curiosities and more. Its fictional collections include **samtel.** and **The Halcyon Reach**.

## What makes it different?

- **A searchable knowledge archive.** Find entries through local search, browse categories, follow related articles and explore backlinks.
- **A separate fictional namespace.** Real-world articles and invented lore are kept apart, with clear labels and structured relationships.
- **Readable source content.** Articles and lore are Markdown files; categories and universe definitions use YAML.
- **References and context.** Articles can include citations, infoboxes, related entries, tags, dates and a table of contents.
- **Open machine-readable data.** The site publishes `llms.txt`, JSON indexes, a typed knowledge graph, a sitemap and raw Markdown endpoints.
- **A distinctive interface.** A dark, aurora-inspired design uses an ASCII identity, mint and blue accents, and monospace details.
- **No account required.** Visitors can browse the archive without signing in.

## Search and Wikipedia fallback

Search starts with ZAARCHIVE's own index. It supports partial words, small typos, and category or tag qualifiers. If there is no local match, the search page can offer results from Wikipedia through its public MediaWiki API.

Wikipedia results are fetched directly by the visitor's browser, clearly identified and kept separate from ZAARCHIVE's own content. They are not silently copied into the archive. A direct Wikipedia search option remains available.

Wikipedia content is available under the [Creative Commons Attribution-ShareAlike 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/). See the relevant Wikipedia pages for their individual attribution and licensing details.

## Fictional worlds and lore

Invented material belongs in the lore collection, not among factual articles.

Each universe has its own manifest and its own records. Lore entries can describe characters, organisations, locations, events, objects and concepts. Typed relationships and timelines connect records and support universe-level browsing.

The **Fictional record** label is an important distinction: a fictional company or event may be documented in detail, but it is not presented as real-world fact.

## AI use and transparency

ZAARCHIVE is a human-directed project that uses AI tools as assistants in its research, writing and development workflows. AI involvement is disclosed here because readers and contributors should be able to understand how material is produced.

AI systems used in the project include:

- **ChatGPT by OpenAI** — including GPT-6 (the assistant used for this README update).
- **DeepSeek 4.1 Flash** — used as an AI assistant for project work.
- **NVIDIA Nemotron models** — multiple Nemotron models and variants have been used; this disclosure intentionally covers the Nemotron family rather than implying that only one model was involved.

Depending on the task, AI assistance may include brainstorming, outlining, research assistance, drafting or rewriting text, suggesting references, generating or reviewing code, debugging, and helping structure fictional lore. Not every tool is used for every contribution, and not every article is AI-generated.

**AI output is not automatically authoritative.** Models can make mistakes, invent details, misread sources or provide outdated information. References should be checked against their original sources, especially for factual, historical, technical or time-sensitive claims. A citation is not proof that the cited source supports the sentence beside it.

Human direction remains central to the project: the project owner chooses topics, provides context and source material, reviews contributions, decides what is accepted, and controls publication. AI tools do not independently own the archive or make final editorial decisions. The use of AI does not remove the need for attribution, fact-checking, copyright awareness or responsible editing.

Fictional lore may intentionally contain invented facts within its own universe. It should remain clearly separated from factual articles.

If you notice an error, questionable citation or unclear AI-assisted passage, please raise it through the repository's contribution process.

## Technology

ZAARCHIVE is built with:

- [Astro](https://astro.build/) for static site generation and content collections
- TypeScript for application and content tooling
- Markdown and YAML for archive content and metadata
- [MiniSearch](https://github.com/lucaong/minisearch) for local search
- [Vitest](https://vitest.dev/) for unit tests
- [Playwright](https://playwright.dev/) and [axe-core](https://github.com/dequelabs/axe-core-npm) for browser and accessibility testing
- GitHub Actions and GitHub Pages for automated checks and hosting

The site is generated at build time and served as static files. There is no application database or custom server required to browse it.

### Privacy

The project itself does not require visitor accounts and does not operate a custom analytics or tracking backend. The optional Wikipedia fallback makes a browser-direct request to Wikipedia when a visitor uses that feature. GitHub Pages and other infrastructure providers may process ordinary technical request data under their own policies.

## Run it locally

### Requirements

- Node.js compatible with the `engines` field in `package.json` (the repository's CI uses Node 24)
- npm
- Git

### Setup

```bash
git clone https://github.com/itztotalynotsam/zaarchive.git
cd zaarchive
npm ci
npm run dev
```

The Astro development server will print its local address in the terminal.

### Useful commands

```bash
npm ci                 # install locked dependencies
npm run dev            # start the development server
npm run check          # run Astro and TypeScript diagnostics
npm test               # run unit tests
npm run build          # validate content and build the production site
npm run verify:links   # validate links and assets in the built site
npx playwright install chromium
npm run test:e2e       # run browser and accessibility tests
npm run ci             # run the complete CI sequence
npm run preview        # preview the production build
```

Run `npm run build` before `npm run verify:links` or `npm run test:e2e`. End-to-end tests exercise the production build, not the development server.

## Project layout

```text
.
├── .github/workflows/       GitHub Actions checks and Pages deployment
├── docs/                    Authoring and contributor documentation
├── public/                  Static public assets and crawler files
├── scripts/                 Build and validation helpers
├── src/
│   ├── assets/images/       Content images
│   ├── components/          Reusable interface components
│   ├── content/
│   │   ├── articles/        Real-world articles (*.md)
│   │   ├── categories/      Nested category manifests (*.yaml)
│   │   ├── lore/            Fictional records, grouped by universe
│   │   └── universes/       Fictional universe manifests
│   ├── layouts/             Page layouts
│   ├── lib/                 Content, category, graph and search logic
│   ├── pages/               Site routes and data endpoints
│   ├── scripts/             Browser-side functionality
│   └── styles/              Site stylesheets
├── tests/
│   ├── unit/                Vitest tests
│   └── e2e/                 Playwright tests
├── astro.config.mjs
├── site.config.mjs
└── package.json
```

For the exact content fields, link conventions, image handling and lore schemas, read **[docs/authoring.md](docs/authoring.md)**.

## Contributing

Contributions are welcome. ZAARCHIVE is designed so that content can be added without a CMS: a typical contribution is a Markdown or YAML file followed by a pull request.

### What can be contributed?

- **Articles:** factual entries about real-world topics.
- **Lore records:** fictional people, organisations, places, events and concepts in an existing or new universe.
- **Categories:** additions to the nested category tree.
- **Corrections:** factual fixes, clearer explanations, improved references, accessibility improvements and bug fixes.
- **Code and design:** improvements to search, navigation, performance, testing and the overall experience.

### Editorial expectations

1. **Be clear about what is factual and what is fictional.** Fictional records belong in the lore namespace.
2. **Use reliable sources.** Prefer primary documents, official records, technical specifications and reputable reporting where appropriate.
3. **Cite claims close to the information they support.** Include publication dates and access dates where useful.
4. **Do not invent citations.** If a source cannot be checked, say so rather than presenting it as verified.
5. **Be transparent about uncertainty.** Distinguish confirmed information, estimates, interpretation and unknown details.
6. **Respect copyright.** Summarise in your own words, quote only what is necessary, and credit external material.
7. **Disclose meaningful AI assistance.** AI-generated or AI-assisted text and code must still be reviewed; contributors are responsible for the material they submit.

### Article example

```md
---
title: "My New Topic"
description: "A concise explanation of the topic and why it belongs in the archive."
category: "existing-category-id"
tags:
  - Example
  - Technology
created: "2026-12-19"
updated: "2026-12-19"
---

Opening paragraph with a [related article](/articles/orange-slovakia/).

## First section

Explain the topic and cite reliable sources.
```

Use an existing category ID, not an invented category name. Internal Markdown links use base-less paths such as `/articles/orange-slovakia/`; the site applies the deployment prefix automatically.

### Before opening a pull request

```bash
npm ci
npm test
npm run build
npm run verify:links
npm run test:e2e
```

See **[docs/authoring.md](docs/authoring.md)** and the site's **[contribution page](https://itztotalynotsam.github.io/zaarchive/contribute/)** for the full instructions.

## Routes and data

The website includes the homepage, article directory, category tree, lore and universe pages, local search, contribution guide and a custom not-found page.

It also publishes machine-readable resources, including:

| Resource | Purpose |
| --- | --- |
| `/llms.txt` | A compact guide to the archive for language models and tools |
| `/archive-index.json` | Structured overview of articles, lore, categories and site metadata |
| `/search-index.json` | Search data used by the browser |
| `/graph.json` | Nodes and typed relationships across the archive |
| `/sitemap.xml` | Search-engine sitemap |
| `/robots.txt` | Crawler guidance |
| Article and lore `.md` routes | Raw Markdown source, including frontmatter |

On the live project site these routes are served beneath `/zaarchive`.

## Deployment

The production site is hosted with GitHub Pages:

https://itztotalynotsam.github.io/zaarchive/

The workflow in `.github/workflows/pages.yml` runs the repository's checks and builds the site. Pushes to the configured deployment branch can publish the generated site when the workflow succeeds. Pull requests are checked before merging.

To configure Pages for a fork, review the repository's GitHub Pages settings and the values in `site.config.mjs`. The current site uses the `/zaarchive` project path; a fork or custom domain may need a different `base` and `siteUrl`.

## Licensing

The repository includes an [MIT License](LICENSE). That licence applies to the material it covers in this repository; it does not relicense third-party sources, trademarks, quoted material or externally supplied assets. Individual references and source licences remain applicable.

Wikipedia search results are retrieved live from Wikipedia and remain subject to Wikipedia's attribution and CC BY-SA 4.0 terms.

---

**ZAARCHIVE — Everything has a place in history.**
