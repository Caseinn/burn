import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_GRANULARITY,
  DEFAULT_RANGE,
  readFilterState,
  serializeFilterSearch,
} from '@/lib/url-state';
import { isDashboardResponse } from '@/types/usage';
import type {
  DashboardFilterState,
  DashboardResponse,
  DashboardState,
  DashboardStatus,
  Granularity,
  RangeKey,
} from '@/types/usage';

const ERROR_MESSAGE = 'Could not load usage data. Check the snapshot sync and try again.';

function readInitialFilters(): DashboardFilterState {
  if (typeof window === 'undefined') {
    return { range: DEFAULT_RANGE, granularity: DEFAULT_GRANULARITY };
  }
  return readFilterState(window.location.search);
}

function buildUsageApiUrl(filters: DashboardFilterState): string {
  const params = new URLSearchParams({
    range: filters.range,
    granularity: filters.granularity,
  });
  return `/api/usage?${params.toString()}`;
}

function filtersFromResponse(response: DashboardResponse | null): DashboardFilterState {
  if (response) {
    return {
      range: response.view.range,
      granularity: response.view.granularity,
    };
  }
  return readInitialFilters();
}

function createInitialCache(response: DashboardResponse | null): Map<string, DashboardResponse> {
  const cache = new Map<string, DashboardResponse>();
  if (response) {
    cache.set(`${response.view.range}:${response.view.granularity}`, response);
  }
  return cache;
}

/**
 * State and computed view for the burn dashboard controls, synced with URL params.
 *
 * @param initialResponse - Server-rendered dashboard payload used as the first view.
 * @returns Current filters, setters, computed dashboard view, and request status.
 */
export function useDashboard(initialResponse: DashboardResponse | null = null): DashboardState {
  const [filters, setFilters] = useState<DashboardFilterState>(() =>
    filtersFromResponse(initialResponse),
  );
  const [response, setResponse] = useState<DashboardResponse | null>(initialResponse);
  const [status, setStatus] = useState<DashboardStatus>(initialResponse ? 'ready' : 'loading');
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);
  const cacheRef = useRef<Map<string, DashboardResponse>>(createInitialCache(initialResponse));
  const { range, granularity } = filters;

  const setRange = (next: RangeKey): void => {
    setFilters((current) => ({ ...current, range: next }));
  };

  const setGranularity = (next: Granularity): void => {
    setFilters((current) => ({ ...current, granularity: next }));
  };

  const retry = (): void => {
    setRequestKey((current) => current + 1);
  };

  useEffect(() => {
    const applyFromUrl = (): void => {
      setFilters(readFilterState(window.location.search));
    };
    window.addEventListener('popstate', applyFromUrl);
    return () => window.removeEventListener('popstate', applyFromUrl);
  }, []);

  useEffect(() => {
    const search = serializeFilterSearch(window.location.search, filters);
    if (window.location.search === search) return;
    const url = `${window.location.pathname}${search}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    const key = `${range}:${granularity}`;
    const cached = cacheRef.current.get(key);

    setError(null);
    setIsFetching(true);
    if (cached) {
      setResponse(cached);
      setStatus('ready');
    } else {
      setStatus('loading');
    }

    const load = async (): Promise<void> => {
      try {
        const res = await fetch(buildUsageApiUrl({ range, granularity }), {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`Usage API returned ${res.status}`);
        const payload: unknown = await res.json();
        if (!isDashboardResponse(payload)) {
          throw new Error('Usage API returned an invalid payload');
        }
        cacheRef.current.set(key, payload);
        setResponse(payload);
        setStatus('ready');
        setError(null);
      } catch {
        if (controller.signal.aborted) return;
        setStatus('error');
        setError(ERROR_MESSAGE);
      } finally {
        if (!controller.signal.aborted) setIsFetching(false);
      }
    };

    void load();
    return () => controller.abort();
  }, [range, granularity, requestKey]);

  return {
    range,
    granularity,
    setRange,
    setGranularity,
    view: response?.view ?? null,
    generatedAt: response?.generatedAt ?? null,
    status,
    isFetching,
    error,
    retry,
  };
}
