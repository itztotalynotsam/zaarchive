import type { APIRoute } from 'astro';
import { getArchive } from '../lib/archive';
import { absoluteUrl } from '../lib/url';

export const GET: APIRoute = async () => {
  const archive = await getArchive();
  const payload = {
    ...archive.graph,
    // Nodes are published with absolute canonical URLs; edges reference node ids.
    nodes: archive.graph.nodes.map((node) => ({ ...node, url: absoluteUrl(node.url) })),
  };
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
