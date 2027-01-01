import { get } from '@vercel/blob';
import { isUsageSnapshot } from '../types/usage';
import type {
  DashboardFilterState,
  DashboardResponse,
  DashboardView,
  Granularity,
  RangeKey,
  UsageSnapshot,
} from '../types/usage';
import { getProviderLabel } from './provider-labels';
import { getDashboardView } from './usage';

const DEFAULT_PATHNAME = 'usage.json';
const SNAPSHOT_TTL_MS = 60 * 1000;

function readEnv(name: string): string | undefined {
  const runtimeEnv = process.env as Record<string, string | undefined>;
  const viteEnv = import.meta.env as Record<string, string | undefined>;
  return runtimeEnv[name] || viteEnv[name];
}

type SnapshotCache = {
  snapshot: UsageSnapshot;
  expiresAt: number;
};

type ViewCache = {
  generatedAt: string;
  view: DashboardView;
};

function sanitizeProviderLabels(snapshot: UsageSnapshot): UsageSnapshot {
  return {
    ...snapshot,
    providers: snapshot.providers.map((provider) => ({
      ...provider,
      label: getProviderLabel(provider.id, provider.label),
    })),
  };
}

let snapshotCache: SnapshotCache | null = null;
const viewCache = new Map<string, ViewCache>();

async function readSnapshot(): Promise<UsageSnapshot> {
  const now = Date.now();
  if (snapshotCache && snapshotCache.expiresAt > now) {
    return snapshotCache.snapshot;
  }

  const pathname = readEnv('BLOB_USAGE_PATHNAME') || DEFAULT_PATHNAME;
  const token = readEnv('BLOB_READ_WRITE_TOKEN');
  const result = await get(pathname, {
    access: 'private',
    useCache: true,
    ...(token ? { token } : {}),
  });
  if (!result || result.statusCode !== 200) {
    throw new Error('Usage snapshot not found');
  }
  const text = await new Response(result.stream).text();
  const parsed: unknown = JSON.parse(text);
  if (!isUsageSnapshot(parsed)) {
    throw new Error('Usage snapshot is invalid');
  }

  const snapshot = sanitizeProviderLabels(parsed);
  if (!snapshotCache || snapshotCache.snapshot.meta.generatedAt !== snapshot.meta.generatedAt) {
    viewCache.clear();
  }
  snapshotCache = { snapshot, expiresAt: now + SNAPSHOT_TTL_MS };
  return snapshot;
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
 * Loads the private usage snapshot and computes the dashboard view for the given filters.
 *
 * @param filters - Active range and granularity selection.
 * @returns Generated timestamp and computed dashboard view.
 */
export async function loadDashboardResponse(
  filters: DashboardFilterState,
): Promise<DashboardResponse> {
  const snapshot = await readSnapshot();
  const view = getCachedView(snapshot, filters.range, filters.granularity);
  return { generatedAt: snapshot.meta.generatedAt, view };
}
