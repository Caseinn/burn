import type { APIRoute } from 'astro';
import { get } from '@vercel/blob';
import { getDashboardView } from '@/lib/usage';
import { readFilterState } from '@/lib/url-state';
import { isUsageSnapshot } from '@/types/usage';
import type { DashboardView, Granularity, RangeKey, UsageSnapshot } from '@/types/usage';

const DEFAULT_PATHNAME = 'usage.json';
const SNAPSHOT_TTL_MS = 60 * 1000;

type SnapshotCache = {
  snapshot: UsageSnapshot;
  expiresAt: number;
};

type ViewCache = {
  generatedAt: string;
  view: DashboardView;
};

let snapshotCache: SnapshotCache | null = null;
const viewCache = new Map<string, ViewCache>();

export const prerender = false;

async function readSnapshot(): Promise<UsageSnapshot> {
  const now = Date.now();
  if (snapshotCache && snapshotCache.expiresAt > now) {
    return snapshotCache.snapshot;
  }

  const pathname = process.env.BLOB_USAGE_PATHNAME || DEFAULT_PATHNAME;
  const result = await get(pathname, { access: 'private', useCache: true });
  if (!result || result.statusCode !== 200) {
    throw new Error('Usage snapshot not found');
  }
  const text = await new Response(result.stream).text();
  const parsed: unknown = JSON.parse(text);
  if (!isUsageSnapshot(parsed)) {
    throw new Error('Usage snapshot is invalid');
  }

  if (!snapshotCache || snapshotCache.snapshot.meta.generatedAt !== parsed.meta.generatedAt) {
    viewCache.clear();
  }
  snapshotCache = { snapshot: parsed, expiresAt: now + SNAPSHOT_TTL_MS };
  return parsed;
}

function getCachedView(
  snapshot: UsageSnapshot,
  range: RangeKey,
  granularity: Granularity,
): DashboardView {
  const key = `${range}:${granularity}`;
  const cached = viewCache.get(key);
  if (cached && cached.generatedAt === snapshot.meta.generatedAt) {
    return cached.view;
  }
  const view = getDashboardView(snapshot, range, granularity);
  viewCache.set(key, { generatedAt: snapshot.meta.generatedAt, view });
  return view;
}

/**
 * Returns only the computed dashboard numbers for the requested range and granularity.
 *
 * @param context - Astro API route context.
 * @returns JSON response with the generated timestamp and computed view.
 */
export const GET: APIRoute = async ({ url }) => {
  const filters = readFilterState(url.search);

  try {
    const snapshot = await readSnapshot();
    const view = getCachedView(snapshot, filters.range, filters.granularity);
    return new Response(JSON.stringify({ generatedAt: snapshot.meta.generatedAt, view }), {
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
