import type { APIRoute } from 'astro';
import { getArchive } from '../lib/archive';
import { buildSearchPayload } from '../lib/search-index';

export const GET: APIRoute = async () => {
  const archive = await getArchive();
  const payload = buildSearchPayload(archive);
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
