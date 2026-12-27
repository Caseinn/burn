/**
 * Aggregated usage row for a single calendar day.
 */
export interface ProviderUsage {
  requests: number;
  promptTokens: number;
  completionTokens: number;
  cachedTokens: number;
  cost: number;
}

/**
 * Usage for a provider/model pair on a single day.
 */
export interface ModelUsage extends ProviderUsage {
  model: string;
  provider: string;
}

/**
 * All usage recorded for a single WIB day.
 */
export interface UsageDay {
  date: string;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  cachedTokens: number;
  cost: number;
  providers: Record<string, ProviderUsage>;
  models: Record<string, ModelUsage>;
}

/**
 * Spend and request totals for one date/hour bucket.
 */
export interface RhythmCell {
  cost: number;
  requests: number;
  promptTokens: number;
  completionTokens: number;
}

/**
 * Weekday/hour cell averaged across the weekday occurrences in the active window.
 */
export interface RhythmBucket extends RhythmCell {
  tokens: number;
}

/**
 * Display metadata for a provider present in the snapshot.
 */
export interface ProviderMeta {
  id: string;
  label: string;
}

/**
 * Metadata describing the exported 9router snapshot.
 */
export interface UsageMeta {
  source: string;
  generatedAt: string;
  firstSeen: string;
  lastSeen: string;
  firstDate: string;
  lastDate: string;
  activeDays: number;
  totalRequests: number;
  totalCost: number;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalCachedTokens: number;
}

/**
 * Full usage snapshot consumed by the dashboard.
 */
export interface UsageSnapshot {
  meta: UsageMeta;
  providers: ProviderMeta[];
  daily: UsageDay[];
  rhythm: Record<string, Record<string, RhythmCell>>;
}

/**
 * Selectable time window for the bar chart.
 */
export type RangeKey = 'all' | '12m' | '90d' | '30d';

/**
 * Selectable bucket size for the bar chart.
 */
export type Granularity = 'daily' | 'monthly';

/**
 * Normalized totals used for KPI cards and tables.
 */
export interface UsageTotals {
  requests: number;
  cost: number;
  promptTokens: number;
  completionTokens: number;
  cachedTokens: number;
  freshTokens: number;
  paidTokens: number;
  cacheHitRate: number;
  activeDays: number;
  avgCostPerRequest: number;
  avgCostPerDay: number;
}

/**
 * A model/provider row aggregated over the active filter window.
 */
export interface ModelRow extends ModelUsage {
  tokens: number;
  freshTokens: number;
  share: number;
  label: string;
  providerLabel: string;
}

/**
 * A provider row aggregated over the active filter window.
 */
export interface ProviderRow extends ProviderUsage {
  id: string;
  label: string;
  color: string;
  share: number;
}

/**
 * A single point in a chart series.
 */
export type TrendPoint = Record<string, string | number | null>;

/**
 * Filtered computed view of the snapshot for the current controls.
 */
export interface DashboardView {
  range: RangeKey;
  granularity: Granularity;
  totals: UsageTotals;
  providers: ProviderRow[];
  models: ModelRow[];
  trend: TrendPoint[];
  rhythm: RhythmBucket[][];
  recentTokenDelta: number | null;
}

/**
 * Computed dashboard payload returned by the usage API.
 */
export interface DashboardResponse {
  generatedAt: string;
  view: DashboardView;
}

/**
 * Shareable dashboard filter state encoded in the URL query string.
 */
export interface DashboardFilterState {
  range: RangeKey;
  granularity: Granularity;
}

/**
 * Loading state for the computed dashboard API request.
 */
export type DashboardStatus = 'loading' | 'ready' | 'error';

/**
 * Derived view plus control setters returned by the dashboard hook.
 */
export interface DashboardState {
  range: RangeKey;
  granularity: Granularity;
  setRange: (range: RangeKey) => void;
  setGranularity: (granularity: Granularity) => void;
  view: DashboardView | null;
  generatedAt: string | null;
  status: DashboardStatus;
  isFetching: boolean;
  error: string | null;
  retry: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isUsageNumberRecord(value: unknown): value is Record<string, ProviderUsage> {
  if (!isRecord(value)) return false;
  return Object.values(value).every(
    (entry) =>
      isRecord(entry) &&
      isFiniteNumber(entry.requests) &&
      isFiniteNumber(entry.promptTokens) &&
      isFiniteNumber(entry.completionTokens) &&
      isFiniteNumber(entry.cachedTokens) &&
      isFiniteNumber(entry.cost),
  );
}

function isUsageMeta(value: unknown): value is UsageMeta {
  return (
    isRecord(value) &&
    isString(value.source) &&
    isString(value.generatedAt) &&
    isString(value.firstSeen) &&
    isString(value.lastSeen) &&
    isString(value.firstDate) &&
    isString(value.lastDate) &&
    isFiniteNumber(value.activeDays) &&
    isFiniteNumber(value.totalRequests) &&
    isFiniteNumber(value.totalCost) &&
    isFiniteNumber(value.totalPromptTokens) &&
    isFiniteNumber(value.totalCompletionTokens) &&
    isFiniteNumber(value.totalCachedTokens)
  );
}

function isProviderMeta(value: unknown): value is ProviderMeta {
  return isRecord(value) && isString(value.id) && isString(value.label);
}

function isUsageDay(value: unknown): value is UsageDay {
  if (!isRecord(value)) return false;
  if (!isUsageNumberRecord(value.providers)) return false;
  if (!isRecord(value.models)) return false;
  const modelsValid = Object.values(value.models).every(
    (entry) =>
      isRecord(entry) &&
      isString(entry.model) &&
      isString(entry.provider) &&
      isFiniteNumber(entry.requests) &&
      isFiniteNumber(entry.promptTokens) &&
      isFiniteNumber(entry.completionTokens) &&
      isFiniteNumber(entry.cachedTokens) &&
      isFiniteNumber(entry.cost),
  );
  return (
    modelsValid &&
    isString(value.date) &&
    isFiniteNumber(value.requests) &&
    isFiniteNumber(value.promptTokens) &&
    isFiniteNumber(value.completionTokens) &&
    isFiniteNumber(value.cachedTokens) &&
    isFiniteNumber(value.cost)
  );
}

function isRhythmGrid(value: unknown): value is Record<string, Record<string, RhythmCell>> {
  if (!isRecord(value)) return false;
  return Object.values(value).every((day) => {
    if (!isRecord(day)) return false;
    return Object.values(day).every(
      (cell) =>
        isRecord(cell) &&
        isFiniteNumber(cell.cost) &&
        isFiniteNumber(cell.requests) &&
        isFiniteNumber(cell.promptTokens) &&
        isFiniteNumber(cell.completionTokens),
    );
  });
}

/**
 * Checks whether an unknown payload has the shape of a usage snapshot.
 *
 * @param value - Parsed JSON payload to validate.
 * @returns True when the value can be treated as a usage snapshot.
 */
export function isUsageSnapshot(value: unknown): value is UsageSnapshot {
  return (
    isRecord(value) &&
    isUsageMeta(value.meta) &&
    Array.isArray(value.providers) &&
    value.providers.every(isProviderMeta) &&
    Array.isArray(value.daily) &&
    value.daily.every(isUsageDay) &&
    isRhythmGrid(value.rhythm)
  );
}

function isRangeKey(value: unknown): value is RangeKey {
  return value === 'all' || value === '12m' || value === '90d' || value === '30d';
}

function isGranularity(value: unknown): value is Granularity {
  return value === 'daily' || value === 'monthly';
}

function isDashboardTotals(value: unknown): value is UsageTotals {
  return (
    isRecord(value) &&
    isFiniteNumber(value.requests) &&
    isFiniteNumber(value.cost) &&
    isFiniteNumber(value.promptTokens) &&
    isFiniteNumber(value.completionTokens) &&
    isFiniteNumber(value.cachedTokens) &&
    isFiniteNumber(value.freshTokens) &&
    isFiniteNumber(value.paidTokens) &&
    isFiniteNumber(value.cacheHitRate) &&
    isFiniteNumber(value.activeDays) &&
    isFiniteNumber(value.avgCostPerRequest) &&
    isFiniteNumber(value.avgCostPerDay)
  );
}

function isArrayOfRecords(value: unknown): value is Record<string, unknown>[] {
  return Array.isArray(value) && value.every(isRecord);
}

function isDashboardView(value: unknown): value is DashboardView {
  return (
    isRecord(value) &&
    isRangeKey(value.range) &&
    isGranularity(value.granularity) &&
    isDashboardTotals(value.totals) &&
    isArrayOfRecords(value.providers) &&
    isArrayOfRecords(value.models) &&
    Array.isArray(value.trend) &&
    Array.isArray(value.rhythm) &&
    (value.recentTokenDelta === null || isFiniteNumber(value.recentTokenDelta))
  );
}

/**
 * Checks whether an unknown payload has the shape of a computed dashboard response.
 *
 * @param value - Parsed JSON payload to validate.
 * @returns True when the value can be treated as a computed dashboard response.
 */
export function isDashboardResponse(value: unknown): value is DashboardResponse {
  return isRecord(value) && isString(value.generatedAt) && isDashboardView(value.view);
}
