import type { BarShapeProps, TooltipContentProps } from 'recharts';
import type { Theme, ThemeOrigin } from './theme';
import type {
  DashboardResponse,
  DashboardView,
  Granularity,
  ProviderRow,
  RangeKey,
  UsageTotals,
} from './usage';

/**
 * Direction of the recent token change indicator.
 */
export type TokenDeltaDirection = 'down' | 'up' | 'flat';

/**
 * A single labeled slice of the input/cache/output token split.
 */
export interface TokenBreakdownItem {
  key: 'input' | 'cache' | 'output';
  label: string;
  value: number;
  share: number;
}

/**
 * Coordinates of a rhythm heatmap cell.
 */
export interface RhythmCellRef {
  weekday: number;
  hour: number;
}

/**
 * A provider entry enriched with values from a single trend point.
 */
export interface TrendProviderBreakdown extends ProviderRow {
  value: number;
  tokens: number;
}

/**
 * Props for the root dashboard component.
 */
export interface DashboardProps {
  initialResponse?: DashboardResponse | null;
}

/**
 * Props for the dashboard hero section.
 */
export interface BurnHeroProps {
  totals: UsageTotals;
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
  recentTokenDelta: number | null;
  theme: Theme;
  onToggleTheme: (origin: ThemeOrigin) => void;
}

/**
 * Props for the range option selector.
 */
export interface RangeFilterProps {
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
}

/**
 * Props for the weekday-by-hour rhythm card.
 */
export interface RhythmCardProps {
  view: DashboardView;
}

/**
 * Props for the model leaderboard card.
 */
export interface ModelsCardProps {
  view: DashboardView;
}

/**
 * Props for the stacked bar trend card.
 */
export interface TrendCardProps {
  view: DashboardView;
  granularity: Granularity;
  onGranularityChange: (granularity: Granularity) => void;
}

/**
 * Props for the dashboard footer.
 */
export interface DashboardFooterProps {
  generatedAt: string;
  isFetching: boolean;
}

/**
 * Props for a loading skeleton bar.
 */
export interface BarProps {
  className: string;
}

/**
 * Props for the custom recharts trend tooltip.
 */
export type TrendTooltipProps = TooltipContentProps & {
  providers: ProviderRow[];
  isMonthly: boolean;
};

/**
 * Props for the custom recharts trend bar shape.
 */
export type TrendBarShapeProps = BarShapeProps & {
  activeIndex: number | null;
};
