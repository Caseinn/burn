import type { APIRoute } from 'astro';
import { loadDashboardResponse } from '@/lib/usage-snapshot';
import { readFilterState } from '@/lib/url-state';

export const prerender = false;

/**
 * Returns only the computed dashboard numbers for the requested range and granularity.
 *
 * @param context - Astro API route context.
 * @returns JSON response with the generated timestamp and computed view.
 */
export const GET: APIRoute = async ({ url }) => {
  const filters = readFilterState(url.search);

  try {
    const response = await loadDashboardResponse(filters);
    return new Response(JSON.stringify(response), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
        'CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to load usage snapshot';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  }
};
