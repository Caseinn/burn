import type {
  DashboardView,
  Granularity,
  ModelRow,
  ProviderRow,
  ProviderUsage,
  RangeKey,
  RhythmBucket,
  UsageDay,
  UsageSnapshot,
  UsageTotals,
  TrendPoint,
} from '@/types/usage';
import { getProviderLabel } from './provider-labels';

/**
 * Color tokens assigned to providers in spend order.
 */
export const PROVIDER_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
] as const;

/**
 * Labels for weekday rows in the burn rhythm grid, starting on Monday.
 */
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/**
 * Range selector options rendered in the chart controls.
 */
export const RANGE_OPTIONS: { key: RangeKey; label: string; title: string }[] = [
  { key: 'all', label: 'ALL', title: 'All recorded days' },
  { key: '12m', label: '12M', title: 'Last 12 months' },
  { key: '90d', label: '90D', title: 'Last 90 days' },
  { key: '30d', label: '30D', title: 'Last 30 days' },
];

/**
 * Granularity selector options for the bar chart.
 */
export const GRANULARITY_OPTIONS: { key: Granularity; label: string; title: string }[] = [
  { key: 'monthly', label: 'Monthly', title: 'Group by month' },
  { key: 'daily', label: 'Daily', title: 'Group by day' },
];

/**
 * Shifts a calendar date by a number of days.
 *
 * @param date - Calendar date in `YYYY-MM-DD` form.
 * @param offset - Number of days to add or subtract.
 * @returns Shifted calendar date.
 */
export function shiftDate(date: string, offset: number): string {
  const shifted = new Date(`${date}T00:00:00.000Z`);
  shifted.setUTCDate(shifted.getUTCDate() + offset);
  return shifted.toISOString().slice(0, 10);
}

/**
 * Enumerates every calendar date between two dates, inclusive.
 *
 * @param start - First calendar date.
 * @param end - Last calendar date.
 * @returns Ordered list of calendar dates.
 */
export function enumerateDates(start: string, end: string): string[] {
  const dates: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    dates.push(cursor);
    cursor = shiftDate(cursor, 1);
  }
  return dates;
}

/**
 * Enumerates every month between two calendar dates, inclusive.
 *
 * @param start - First calendar date.
 * @param end - Last calendar date.
 * @returns Ordered `YYYY-MM` month keys.
 */
export function enumerateMonths(start: string, end: string): string[] {
  const months: string[] = [];
  let year = Number(start.slice(0, 4));
  let month = Number(start.slice(5, 7));
  const endYear = Number(end.slice(0, 4));
  const endMonth = Number(end.slice(5, 7));
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${year}-${String(month).padStart(2, '0')}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return months;
}

/**
 * Resolves the calendar window for a range selection, anchored to the latest recorded day.
 *
 * @param snapshot - Usage snapshot.
 * @param range - Selected range.
 * @returns Inclusive start and end dates.
 */
export function resolveRangeWindow(
  snapshot: UsageSnapshot,
  range: RangeKey,
): { start: string; end: string } {
  const end = snapshot.meta.lastDate;
  if (range === 'all') {
    return { start: snapshot.meta.firstDate, end };
  }
  const length = range === '12m' ? 365 : range === '90d' ? 90 : 30;
  return { start: shiftDate(end, -(length - 1)), end };
}

/**
 * Describes a range selection for card subtitles.
 *
 * @param range - Selected range.
 * @returns Lowercase window label such as `last 90 days` or `all time`.
 */
export function getRangeLabel(range: RangeKey): string {
  const option = RANGE_OPTIONS.find((candidate) => candidate.key === range);
  if (range === 'all') return 'all time';
  return option ? option.title.toLowerCase() : range;
}

function getWeekdayIndex(date: string): number {
  const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
  return (weekday + 6) % 7;
}

function createEmptyProviderUsage(): ProviderUsage {
  return {
    requests: 0,
    promptTokens: 0,
    completionTokens: 0,
    cachedTokens: 0,
    cost: 0,
  };
}

function createEmptyDay(date: string): UsageDay {
  return {
    date,
    requests: 0,
    promptTokens: 0,
    completionTokens: 0,
    cachedTokens: 0,
    cost: 0,
    providers: {},
    models: {},
  };
}

function roundValue(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/**
 * Builds the daily series for a window, filling missing dates with zeroes.
 *
 * @param snapshot - Usage snapshot.
 * @param start - Inclusive start date.
 * @param end - Inclusive end date.
 * @returns Ordered daily rows.
 */
export function getDays(snapshot: UsageSnapshot, start: string, end: string): UsageDay[] {
  const byDate = new Map(snapshot.daily.map((day) => [day.date, day]));
  return enumerateDates(start, end).map((date) => byDate.get(date) ?? createEmptyDay(date));
}

/**
 * Sums usage fields across a list of days.
 *
 * @param days - Daily usage rows.
 * @param calendarDays - Number of calendar days used for the daily average.
 * @returns Aggregated totals and derived burn metrics.
 */
export function computeTotals(days: UsageDay[], calendarDays: number): UsageTotals {
  const totals = days.reduce(
    (acc, day) => {
      acc.requests += day.requests;
      acc.cost += day.cost;
      acc.promptTokens += day.promptTokens;
      acc.completionTokens += day.completionTokens;
      acc.cachedTokens += day.cachedTokens;
      if (day.requests > 0) acc.activeDays += 1;
      return acc;
    },
    {
      requests: 0,
      cost: 0,
      promptTokens: 0,
      completionTokens: 0,
      cachedTokens: 0,
      activeDays: 0,
    },
  );

  const freshTokens = Math.max(totals.promptTokens - totals.cachedTokens, 0);
  const divisor = Math.max(calendarDays, 1);

  return {
    ...totals,
    freshTokens,
    paidTokens: freshTokens + totals.completionTokens,
    cacheHitRate: totals.promptTokens > 0 ? totals.cachedTokens / totals.promptTokens : 0,
    avgCostPerRequest: totals.requests > 0 ? totals.cost / totals.requests : 0,
    avgCostPerDay: totals.cost / divisor,
  };
}

/**
 * Resolves a provider's display color from its all-time spend rank.
 *
 * @param providerId - Provider identifier.
 * @param providers - Provider metadata list ordered by spend.
 * @returns CSS color value.
 */
export function getProviderColor(
  providerId: string,
  providers: UsageSnapshot['providers'],
): string {
  const index = providers.findIndex((provider) => provider.id === providerId);
  return PROVIDER_COLORS[(index < 0 ? 0 : index) % PROVIDER_COLORS.length];
}

/**
 * Aggregates provider totals for a day series.
 *
 * @param snapshot - Usage snapshot.
 * @param days - Daily rows in the active window.
 * @param totalCost - Window cost used for share calculation.
 * @returns Provider rows sorted by spend.
 */
export function buildProviderRows(
  snapshot: UsageSnapshot,
  days: UsageDay[],
  totalCost: number,
): ProviderRow[] {
  const labelById = new Map(snapshot.providers.map((provider) => [provider.id, provider.label]));
  const merged = new Map<string, ProviderUsage>();

  for (const day of days) {
    for (const [id, usage] of Object.entries(day.providers)) {
      const current = merged.get(id) ?? createEmptyProviderUsage();
      current.requests += usage.requests;
      current.promptTokens += usage.promptTokens;
      current.completionTokens += usage.completionTokens;
      current.cachedTokens += usage.cachedTokens;
      current.cost += usage.cost;
      merged.set(id, current);
    }
  }

  return [...merged.entries()]
    .map(([id, usage]) => ({
      ...usage,
      id,
      label: labelById.get(id) ?? getProviderLabel(id),
      share: totalCost > 0 ? usage.cost / totalCost : 0,
      color: getProviderColor(id, snapshot.providers),
    }))
    .sort((a, b) => b.cost - a.cost || b.requests - a.requests);
}

/**
 * Strips a vendor namespace prefix from a model identifier.
 *
 * @param model - Raw model identifier, optionally prefixed with a vendor slug.
 * @returns Model name without the namespace prefix.
 */
export function getModelLabel(model: string): string {
  const parts = model.split('/');
  return parts[parts.length - 1] || model;
}

/**
 * Aggregates model totals for a day series, merging the same model across providers.
 *
 * @param snapshot - Usage snapshot.
 * @param days - Daily rows in the active window.
 * @param totalTokens - Window token total used for share calculation.
 * @returns Model rows sorted by token count.
 */
export function buildModelRows(
  snapshot: UsageSnapshot,
  days: UsageDay[],
  totalTokens: number,
): ModelRow[] {
  const labelById = new Map(snapshot.providers.map((provider) => [provider.id, provider.label]));
  const merged = new Map<
    string,
    ProviderUsage & { model: string; provider: string; providerCosts: Map<string, number> }
  >();

  for (const day of days) {
    for (const usage of Object.values(day.models)) {
      const modelKey = getModelLabel(usage.model);
      const current =
        merged.get(modelKey) ??
        ({
          ...createEmptyProviderUsage(),
          model: modelKey,
          provider: usage.provider,
          providerCosts: new Map<string, number>(),
        } as ProviderUsage & {
          model: string;
          provider: string;
          providerCosts: Map<string, number>;
        });
      current.requests += usage.requests;
      current.promptTokens += usage.promptTokens;
      current.completionTokens += usage.completionTokens;
      current.cachedTokens += usage.cachedTokens;
      current.cost += usage.cost;
      current.providerCosts.set(
        usage.provider,
        (current.providerCosts.get(usage.provider) ?? 0) + usage.cost,
      );
      merged.set(modelKey, current);
    }
  }

  return [...merged.values()]
    .map((row) => {
      const rankedProviders = [...row.providerCosts.entries()].sort((a, b) => b[1] - a[1]);
      const topProvider = rankedProviders[0]?.[0] ?? row.provider;
      const providerLabel = rankedProviders
        .slice(0, 2)
        .map(([id]) => labelById.get(id) ?? getProviderLabel(id))
        .join(' · ');
      const tokens = row.promptTokens + row.completionTokens;
      return {
        model: row.model,
        provider: topProvider,
        providerLabel:
          rankedProviders.length > 2
            ? `${providerLabel} +${rankedProviders.length - 2}`
            : providerLabel,
        label: row.model.split('/').slice(-1)[0] ?? row.model,
        requests: row.requests,
        promptTokens: row.promptTokens,
        completionTokens: row.completionTokens,
        cachedTokens: row.cachedTokens,
        freshTokens: Math.max(row.promptTokens - row.cachedTokens, 0),
        cost: row.cost,
        tokens,
        share: totalTokens > 0 ? tokens / totalTokens : 0,
      };
    })
    .sort((a, b) => b.tokens - a.tokens || b.cost - a.cost || b.requests - a.requests);
}

function buildProviderPoint(
  key: string,
  providers: ProviderRow[],
  costByProvider: Record<string, ProviderUsage>,
): TrendPoint {
  const point: TrendPoint = { key };
  let total = 0;
  let totalTokens = 0;
  let freshTokens = 0;
  let cachedTokens = 0;
  let outputTokens = 0;
  for (const provider of providers) {
    const usage = costByProvider[provider.id];
    const value = usage?.cost ?? 0;
    const tokens = (usage?.promptTokens ?? 0) + (usage?.completionTokens ?? 0);
    const cached = usage?.cachedTokens ?? 0;
    const fresh = Math.max((usage?.promptTokens ?? 0) - cached, 0);
    point[provider.id] = value;
    point[`${provider.id}__tokens`] = tokens;
    total += value;
    totalTokens += tokens;
    freshTokens += fresh;
    cachedTokens += cached;
    outputTokens += usage?.completionTokens ?? 0;
  }
  point.total = total;
  point.tokens = totalTokens;
  point.freshTokens = freshTokens;
  point.cachedTokens = cachedTokens;
  point.outputTokens = outputTokens;
  return point;
}

/**
 * Builds stacked bar chart points grouped by day or month.
 *
 * @param days - Daily rows in the active window.
 * @param providers - Providers present in the window.
 * @param granularity - Bucket size for the chart.
 * @returns Chart-ready points with provider cost keys and a total.
 */
export function buildChartData(
  days: UsageDay[],
  providers: ProviderRow[],
  granularity: Granularity,
): TrendPoint[] {
  if (granularity === 'daily') {
    return days.map((day) => buildProviderPoint(day.date, providers, day.providers));
  }

  const months = enumerateMonths(
    days[0]?.date ?? '0000-01',
    days[days.length - 1]?.date ?? '0000-01',
  );
  const buckets = new Map<string, Record<string, ProviderUsage>>();
  for (const month of months) buckets.set(month, {});

  for (const day of days) {
    const monthKey = day.date.slice(0, 7);
    const bucket = buckets.get(monthKey) ?? {};
    for (const [id, usage] of Object.entries(day.providers)) {
      const current = bucket[id] ?? createEmptyProviderUsage();
      current.requests += usage.requests;
      current.promptTokens += usage.promptTokens;
      current.completionTokens += usage.completionTokens;
      current.cachedTokens += usage.cachedTokens;
      current.cost += usage.cost;
      bucket[id] = current;
    }
    buckets.set(monthKey, bucket);
  }

  return months.map((month) => buildProviderPoint(month, providers, buckets.get(month) ?? {}));
}

/**
 * Averages the hourly rhythm grid across weekday occurrences in a window.
 *
 * @param snapshot - Usage snapshot.
 * @param days - Daily rows in the active window.
 * @returns Seven weekday rows of twenty-four hourly averages.
 */
export function buildRhythm(snapshot: UsageSnapshot, days: UsageDay[]): RhythmBucket[][] {
  const grid: RhythmBucket[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, () => ({
      cost: 0,
      requests: 0,
      promptTokens: 0,
      completionTokens: 0,
      tokens: 0,
    })),
  );
  const occurrences = Array.from({ length: 7 }, () => 0);

  for (const day of days) {
    const weekday = getWeekdayIndex(day.date);
    occurrences[weekday] += 1;
    const hours = snapshot.rhythm[day.date] ?? {};
    for (const [hourKey, cell] of Object.entries(hours)) {
      const hour = Number(hourKey);
      const target = grid[weekday]?.[hour];
      if (!target) continue;
      target.cost += cell.cost;
      target.requests += cell.requests;
      target.promptTokens += cell.promptTokens;
      target.completionTokens += cell.completionTokens;
    }
  }

  for (let weekday = 0; weekday < 7; weekday += 1) {
    const divisor = Math.max(occurrences[weekday], 1);
    for (let hour = 0; hour < 24; hour += 1) {
      const target = grid[weekday][hour];
      const promptTokens = target.promptTokens / divisor;
      const completionTokens = target.completionTokens / divisor;
      target.cost = roundValue(target.cost / divisor, 6);
      target.requests = roundValue(target.requests / divisor, 2);
      target.promptTokens = roundValue(promptTokens, 2);
      target.completionTokens = roundValue(completionTokens, 2);
      target.tokens = roundValue(promptTokens + completionTokens, 2);
    }
  }

  return grid;
}

/**
 * Computes the token change between the latest seven days and the prior seven days.
 *
 * @param snapshot - Usage snapshot.
 * @returns Token difference, or null when the prior week had no activity.
 */
export function getRecentTokenDelta(snapshot: UsageSnapshot): number | null {
  const end = snapshot.meta.lastDate;
  const recentStart = shiftDate(end, -6);
  const previousEnd = shiftDate(recentStart, -1);
  const previousStart = shiftDate(recentStart, -7);
  const recent = computeTotals(getDays(snapshot, recentStart, end), 7);
  const previous = computeTotals(getDays(snapshot, previousStart, previousEnd), 7);
  if (previous.requests === 0) return null;
  const recentTokens = recent.promptTokens + recent.completionTokens;
  const previousTokens = previous.promptTokens + previous.completionTokens;
  return recentTokens - previousTokens;
}

/**
 * Computes the complete dashboard view for the selected window and granularity.
 *
 * @param snapshot - Usage snapshot.
 * @param range - Selected time window.
 * @param granularity - Bar chart granularity.
 * @returns Derived totals, rows, chart series, rhythm grid, and recent trend.
 */
export function getDashboardView(
  snapshot: UsageSnapshot,
  range: RangeKey,
  granularity: Granularity,
): DashboardView {
  if (!snapshot.meta.lastDate || snapshot.daily.length === 0) {
    return {
      range,
      granularity,
      totals: computeTotals([], 0),
      providers: [],
      models: [],
      trend: [],
      rhythm: buildRhythm(snapshot, []),
      recentTokenDelta: null,
    };
  }

  const window = resolveRangeWindow(snapshot, range);
  const days = getDays(snapshot, window.start, window.end);
  const totals = computeTotals(days, days.length);
  const providers = buildProviderRows(snapshot, days, totals.cost);
  const totalTokens = totals.promptTokens + totals.completionTokens;
  const models = buildModelRows(snapshot, days, totalTokens);

  return {
    range,
    granularity,
    totals,
    providers,
    models,
    trend: buildChartData(days, providers, granularity),
    rhythm: buildRhythm(snapshot, days),
    recentTokenDelta: getRecentTokenDelta(snapshot),
  };
}

/**
 * Finds the highest-token usage hour cell in a rhythm grid.
 *
 * @param grid - Seven weekday rows of hourly cells.
 * @returns Peak cell coordinates and usage, or null when the grid is empty.
 */
export function getRhythmPeak(
  grid: RhythmBucket[][],
): { weekday: number; hour: number; cell: RhythmBucket } | null {
  let peak: { weekday: number; hour: number; cell: RhythmBucket } | null = null;
  for (let weekday = 0; weekday < grid.length; weekday += 1) {
    for (let hour = 0; hour < grid[weekday].length; hour += 1) {
      const cell = grid[weekday][hour];
      if (cell.tokens <= 0) continue;
      if (!peak || cell.tokens > peak.cell.tokens) {
        peak = { weekday, hour, cell };
      }
    }
  }
  return peak;
}

/**
 * Maps a cell's value to a normalized heat intensity.
 *
 * @param value - Cell value.
 * @param maxValue - Highest value in the grid.
 * @returns Ratio from zero to one.
 */
export function getHeatRatio(value: number, maxValue: number): number {
  if (maxValue <= 0 || value <= 0) return 0;
  return value / maxValue;
}
