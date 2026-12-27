import { formatHour, formatInteger, formatTokensCompact } from './format';
import { getHeatRatio, getRangeLabel, getRhythmPeak, WEEKDAY_LABELS } from './usage';
import type { ChartConfig } from '../types/chart';
import type {
  RhythmCellRef,
  TokenBreakdownItem,
  TokenDeltaDirection,
  TrendProviderBreakdown,
} from '../types/dashboard';
import type { Theme } from '../types/theme';
import type {
  DashboardView,
  ModelRow,
  ProviderRow,
  RhythmBucket,
  TrendPoint,
  UsageTotals,
} from '../types/usage';

/**
 * Message returned to the dashboard when a usage request fails.
 */
export const DASHBOARD_ERROR_MESSAGE =
  'Could not load usage data. Check the snapshot sync and try again.';

/**
 * Totals the prompt and completion token counts.
 *
 * @param totals - Aggregated usage totals.
 * @returns Total tokens counted in the window.
 */
export function getTotalTokens(totals: UsageTotals): number {
  return totals.promptTokens + totals.completionTokens;
}

/**
 * Splits token counts into input, cache, and output shares.
 *
 * @param freshTokens - Uncached input tokens.
 * @param cachedTokens - Cached input tokens.
 * @param outputTokens - Completion tokens.
 * @returns Ordered breakdown items with shares of the combined total.
 */
export function buildTokenBreakdown(
  freshTokens: number,
  cachedTokens: number,
  outputTokens: number,
): TokenBreakdownItem[] {
  const total = freshTokens + cachedTokens + outputTokens;
  const share = (value: number): number => (total > 0 ? value / total : 0);
  return [
    { key: 'input', label: 'Input', value: freshTokens, share: share(freshTokens) },
    { key: 'cache', label: 'Cache', value: cachedTokens, share: share(cachedTokens) },
    { key: 'output', label: 'Output', value: outputTokens, share: share(outputTokens) },
  ];
}

/**
 * Splits window totals into input, cache, and output shares.
 *
 * @param totals - Aggregated usage totals.
 * @returns Ordered breakdown items.
 */
export function getTokenBreakdown(totals: UsageTotals): TokenBreakdownItem[] {
  return buildTokenBreakdown(totals.freshTokens, totals.cachedTokens, totals.completionTokens);
}

/**
 * Splits a trend point's totals into input, cache, and output shares.
 *
 * @param row - Trend point under the cursor.
 * @returns Ordered breakdown items.
 */
export function getTrendTokenBreakdown(row: TrendPoint): TokenBreakdownItem[] {
  return buildTokenBreakdown(
    Number(row.freshTokens ?? 0),
    Number(row.cachedTokens ?? 0),
    Number(row.outputTokens ?? 0),
  );
}

/**
 * Splits a model row's tokens into input, cache, and output shares.
 *
 * @param model - Model row to split.
 * @returns Ordered breakdown items.
 */
export function getModelTokenBreakdown(model: ModelRow): TokenBreakdownItem[] {
  return buildTokenBreakdown(model.freshTokens, model.cachedTokens, model.completionTokens);
}

/**
 * Formats a token breakdown as a compact one-line summary.
 *
 * @param items - Breakdown items to format.
 * @returns Inline summary such as `Input 1.2B · Cache 3.4B · Output 56.00M`.
 */
export function formatTokenBreakdown(items: TokenBreakdownItem[]): string {
  return items.map((item) => `${item.label} ${formatTokensCompact(item.value)}`).join(' · ');
}

/**
 * Determines whether the recent token delta is a gain, loss, or unchanged.
 *
 * @param recentTokenDelta - Token difference from the prior seven days.
 * @returns Direction classification for the delta indicator.
 */
export function getTokenDeltaDirection(recentTokenDelta: number | null): TokenDeltaDirection {
  if (recentTokenDelta === null || recentTokenDelta === 0) return 'flat';
  return recentTokenDelta < 0 ? 'down' : 'up';
}

/**
 * Formats the recent token delta with its sign.
 *
 * @param recentTokenDelta - Token difference from the prior seven days.
 * @returns Signed compact token string, or an empty string when unavailable.
 */
export function getSignedTokenDelta(recentTokenDelta: number | null): string {
  if (recentTokenDelta === null) return '';
  const sign = recentTokenDelta > 0 ? '+' : recentTokenDelta < 0 ? '-' : '';
  return `${sign}${formatTokensCompact(Math.abs(recentTokenDelta))}`;
}

/**
 * Computes the color scheme that the theme toggle will switch to.
 *
 * @param theme - Active color scheme.
 * @returns The opposite color scheme.
 */
export function getNextTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

/**
 * Builds the hover label for the rhythm heatmap.
 *
 * @param hovered - Cell currently under the pointer, if any.
 * @param peak - Highest-token cell in the grid, if any.
 * @returns Label describing the active density cell.
 */
export function getRhythmActiveLabel(
  hovered: RhythmCellRef | null,
  peak: ReturnType<typeof getRhythmPeak>,
): string {
  if (hovered) {
    return `${WEEKDAY_LABELS[hovered.weekday]} ${formatHour(hovered.hour)} WIB`;
  }
  if (peak) {
    return `Peak · ${WEEKDAY_LABELS[peak.weekday]} ${formatHour(peak.hour)} WIB`;
  }
  return 'No usage recorded';
}

/**
 * Builds the accessible summary for the rhythm heatmap.
 *
 * @param view - Computed dashboard view.
 * @param peak - Highest-token cell in the grid, if any.
 * @returns Sentence describing the heatmap and its peak.
 */
export function getRhythmSummary(
  view: DashboardView,
  peak: ReturnType<typeof getRhythmPeak>,
): string {
  const rangeLabel = getRangeLabel(view.range);
  if (!peak) {
    return `Average token usage heatmap by weekday and WIB hour over the ${rangeLabel} range. No usage recorded.`;
  }
  const peakDay = WEEKDAY_LABELS[peak.weekday];
  const peakHour = formatHour(peak.hour);
  return `Average token usage heatmap by weekday and WIB hour over the ${rangeLabel} range. Peak ${peakDay} ${peakHour} WIB at ${formatTokensCompact(peak.cell.tokens)} tokens average.`;
}

/**
 * Builds the detail line for the selected rhythm cell.
 *
 * @param cell - Active heatmap cell, if any.
 * @returns Average tokens and calls text, or a dash placeholder.
 */
export function getRhythmCellDetail(cell: RhythmBucket | undefined): string {
  if (cell && cell.tokens > 0) {
    return `avg ${formatTokensCompact(cell.tokens)} tokens · ${formatInteger(cell.requests)} calls`;
  }
  return '—';
}

/**
 * Computes the background color for a rhythm cell.
 *
 * @param tokens - Cell token average.
 * @param maxTokens - Highest token average in the grid.
 * @returns CSS color mix string, or undefined for an empty cell.
 */
export function getRhythmCellColor(tokens: number, maxTokens: number): string | undefined {
  if (tokens <= 0) return undefined;
  const ratio = getHeatRatio(tokens, maxTokens);
  const alpha = 0.1 + 0.9 * Math.pow(ratio, 0.55);
  return `color-mix(in oklab, var(--chart-1) ${Math.round(alpha * 100)}%, var(--heat-base))`;
}

/**
 * Selects the models displayed in the leaderboard summary.
 *
 * @param models - All models in the active window.
 * @returns Up to five leading models.
 */
export function getFeaturedModels(models: ModelRow[]): ModelRow[] {
  return models.slice(0, 5);
}

/**
 * Builds the recharts config for provider token series.
 *
 * @param providers - Providers present in the window.
 * @returns Series config keyed by provider token field.
 */
export function buildTrendChartConfig(providers: ProviderRow[]): ChartConfig {
  return Object.fromEntries(
    providers.map((provider) => [
      `${provider.id}__tokens`,
      { label: provider.label, color: provider.color },
    ]),
  );
}

/**
 * Builds the accessible chart summary for the trend card.
 *
 * @param view - Computed dashboard view.
 * @returns Sentence describing the chart period, total tokens, and requests.
 */
export function getTrendChartSummary(view: DashboardView): string {
  const isMonthly = view.granularity === 'monthly';
  const totalTokens = getTotalTokens(view.totals);
  return `${isMonthly ? 'Monthly' : 'Daily'} token usage by provider over ${getRangeLabel(view.range)}. Total ${formatTokensCompact(totalTokens)} tokens across ${view.totals.requests.toLocaleString()} requests.`;
}

/**
 * Checks whether the trend card has no requests to display.
 *
 * @param view - Computed dashboard view.
 * @returns True when the window contains no requests.
 */
export function isTrendEmpty(view: DashboardView): boolean {
  return view.totals.requests === 0;
}

/**
 * Resolves the provider breakdown shown in a trend tooltip.
 *
 * @param row - Trend point under the cursor.
 * @param providers - Providers present in the window.
 * @returns Non-empty providers sorted by tokens then spend.
 */
export function getTrendProviderBreakdown(
  row: TrendPoint,
  providers: ProviderRow[],
): TrendProviderBreakdown[] {
  return providers
    .map((provider) => ({
      ...provider,
      value: Number(row[provider.id] ?? 0),
      tokens: Number(row[`${provider.id}__tokens`] ?? 0),
    }))
    .filter((provider) => provider.value > 0 || provider.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens || b.value - a.value);
}

/**
 * Advances the active trend point for a keyboard event.
 *
 * @param key - Pressed key name.
 * @param pointCount - Number of points in the trend series.
 * @param current - Currently active point index, or null.
 * @returns Next active index, or undefined when the key is ignored.
 */
export function updateTrendActiveIndex(
  key: string,
  pointCount: number,
  current: number | null,
): number | null | undefined {
  if (pointCount === 0) return undefined;
  if (key === 'ArrowRight') {
    return current === null ? 0 : (current + 1) % pointCount;
  }
  if (key === 'ArrowLeft') {
    return current === null ? pointCount - 1 : (current - 1 + pointCount) % pointCount;
  }
  if (key === 'Enter') {
    return current === null ? 0 : null;
  }
  return undefined;
}

/**
 * Parses the tooltip index emitted by recharts.
 *
 * @param index - Active tooltip index from chart state.
 * @returns Valid numeric index, or null when unavailable.
 */
export function getTrendActiveIndex(index: number | string | null | undefined): number | null {
  if (index === undefined || index === null) return null;
  const numericIndex = Number(index);
  return Number.isFinite(numericIndex) ? numericIndex : null;
}
