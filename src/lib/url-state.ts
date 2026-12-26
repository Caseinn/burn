import { GRANULARITY_OPTIONS, RANGE_OPTIONS } from './usage';
import type { DashboardFilterState, Granularity, RangeKey } from '../types/usage';

/**
 * Default time window used when the URL has no valid range param.
 */
export const DEFAULT_RANGE: RangeKey = 'all';

/**
 * Default chart granularity used when the URL has no valid granularity param.
 */
export const DEFAULT_GRANULARITY: Granularity = 'monthly';

const RANGE_KEYS = new Set<string>(RANGE_OPTIONS.map((option) => option.key));
const GRANULARITY_KEYS = new Set<string>(GRANULARITY_OPTIONS.map((option) => option.key));

function isRangeKey(value: string | null): value is RangeKey {
  return value !== null && RANGE_KEYS.has(value);
}

function isGranularity(value: string | null): value is Granularity {
  return value !== null && GRANULARITY_KEYS.has(value);
}

/**
 * Reads dashboard filter state from a URL query string, falling back to defaults.
 *
 * @param search - URL query string, with or without a leading question mark.
 * @returns Validated filter state.
 */
export function readFilterState(search: string): DashboardFilterState {
  const params = new URLSearchParams(search);
  const range = params.get('range');
  const granularity = params.get('granularity');
  return {
    range: isRangeKey(range) ? range : DEFAULT_RANGE,
    granularity: isGranularity(granularity) ? granularity : DEFAULT_GRANULARITY,
  };
}

/**
 * Merges filter state into an existing URL query string, omitting defaults.
 *
 * @param search - Existing URL query string, with or without a leading question mark.
 * @param state - Filter state to encode.
 * @returns Query string, or an empty string when no params remain.
 */
export function serializeFilterSearch(search: string, state: DashboardFilterState): string {
  const params = new URLSearchParams(search);
  if (state.range === DEFAULT_RANGE) {
    params.delete('range');
  } else {
    params.set('range', state.range);
  }
  if (state.granularity === DEFAULT_GRANULARITY) {
    params.delete('granularity');
  } else {
    params.set('granularity', state.granularity);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}
