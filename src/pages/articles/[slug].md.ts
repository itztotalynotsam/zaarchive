import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { getArchive } from '../../lib/archive';

export async function getStaticPaths() {
  const archive = await getArchive();
  return archive.articles.map((article) => ({
    params: { slug: article.slug },
    props: { slug: article.slug },
  }));
}

/** Serve the authored Markdown source (frontmatter + body) as raw text. */
export const GET: APIRoute = async ({ props }) => {
  const archive = await getArchive();
  const article = archive.articlesBySlug.get((props as { slug: string }).slug);
  if (!article) throw new Error('Unknown article for raw Markdown endpoint');

  const root = process.cwd();
  const candidates: string[] = [];
  if (article.filePath) {
    candidates.push(path.isAbsolute(article.filePath) ? article.filePath : path.resolve(root, article.filePath));
  }
  candidates.push(path.resolve(root, 'src/content/articles', `${article.slug}.md`));

  let raw = '';
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      raw = fs.readFileSync(candidate, 'utf8');
      break;
    }
  }
  if (!raw) raw = article.body;
  raw = raw.replace(/\r\n/g, '\n');
  if (!raw.endsWith('\n')) raw += '\n';

  return new Response(raw, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
