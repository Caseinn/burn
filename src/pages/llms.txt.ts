import type { APIRoute } from 'astro';
import { buildLlmsTxt } from '@/lib/llms';
import { resolveSiteOrigin } from '@/lib/seo';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = resolveSiteOrigin(site);
  return new Response(buildLlmsTxt(origin), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
