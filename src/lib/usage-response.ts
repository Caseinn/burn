import { readFilterState } from './url-state';
import { loadDashboardResponse } from './usage-snapshot';

/**
 * Handles a computed usage API request and serializes the result.
 *
 * @param search - URL query string with range and granularity filters.
 * @returns JSON response with caching headers or an error payload.
 */
export async function createUsageResponse(search: string): Promise<Response> {
  const filters = readFilterState(search);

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
}
