import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { getArchive } from '../../../lib/archive';

export async function getStaticPaths() {
  const archive = await getArchive();
  return archive.lore.map((record) => ({
    params: { universe: record.universeId, slug: record.slug },
    props: { key: record.id },
  }));
}

/** Serve the authored Markdown source (frontmatter + body) of a fictional record. */
export const GET: APIRoute = async ({ props }) => {
  const archive = await getArchive();
  const record = archive.loreByKey.get((props as { key: string }).key);
  if (!record) throw new Error('Unknown lore record for raw Markdown endpoint');

  const root = process.cwd();
  const candidates: string[] = [];
  if (record.filePath) {
    candidates.push(path.isAbsolute(record.filePath) ? record.filePath : path.resolve(root, record.filePath));
  }
  candidates.push(
    path.resolve(root, 'src/content/lore', record.universeId, `${record.slug}.md`),
  );

  let raw = '';
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      raw = fs.readFileSync(candidate, 'utf8');
      break;
    }
  }
  if (!raw) raw = record.body;
  raw = raw.replace(/\r\n/g, '\n');
  if (!raw.endsWith('\n')) raw += '\n';

  return new Response(raw, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
