import { useEffect, useState, type KeyboardEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  XAxis,
  YAxis,
  type BarShapeProps,
  type TooltipContentProps,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  formatDayLong,
  formatDayShort,
  formatMonthLong,
  formatMonthShort,
  formatPercent,
  formatTokensCompact,
  formatUsdPrecise,
} from '@/lib/format';
import { GRANULARITY_OPTIONS, getRangeLabel } from '@/lib/usage';
import { cn } from '@/lib/utils';
import type { DashboardView, Granularity, ProviderRow, TrendPoint } from '@/types/usage';

interface TrendCardProps {
  view: DashboardView;
  granularity: Granularity;
  onGranularityChange: (granularity: Granularity) => void;
}

type TrendTooltipProps = TooltipContentProps & {
  providers: ProviderRow[];
  isMonthly: boolean;
};

type TrendBarShapeProps = BarShapeProps & {
  activeIndex: number | null;
};

function TrendBarShape({
  activeIndex,
  originalDataIndex,
  x,
  y,
  width,
  height,
  radius,
  fill,
}: TrendBarShapeProps) {
  const isDimmed = activeIndex !== null && String(activeIndex) !== String(originalDataIndex);

  return (
    <Rectangle
      x={x}
      y={y}
      width={width}
      height={height}
      radius={radius}
      fill={fill}
      opacity={isDimmed ? 0.22 : 1}
      style={{ transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)' }}
    />
  );
}

function TrendTooltip({ active, payload, label, providers, isMonthly }: TrendTooltipProps) {
  if (!active || !payload?.length) return null;

  const row = payload[0]?.payload as TrendPoint | undefined;
  if (!row) return null;

  const title = isMonthly ? formatMonthLong(String(label)) : formatDayLong(String(label));
  const total = Number(row.total ?? 0);
  const totalTokens = Number(row.tokens ?? 0);
  if (total === 0 && totalTokens === 0) return null;
  const breakdown = providers
    .map((provider) => ({
      ...provider,
      value: Number(row[provider.id] ?? 0),
      tokens: Number(row[`${provider.id}__tokens`] ?? 0),
    }))
    .filter((provider) => provider.value > 0 || provider.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens || b.value - a.value);

  return (
    <div className="pointer-events-none min-w-72 rounded-lg border border-border bg-popover px-3 py-2.5 text-xs shadow-xl animate-in fade-in-0 zoom-in-95 duration-150">
      <div className="font-mono text-[10px] tracking-wide text-muted-foreground">{title}</div>
      <div className="mt-2 grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-3 border-b border-border/60 pb-2">
        <span className="text-muted-foreground">Total</span>
        <span />
        <span className="text-right font-mono text-[11px] font-medium text-foreground">
          {formatTokensCompact(totalTokens)}
        </span>
        <span className="text-right font-mono text-muted-foreground">
          {formatUsdPrecise(total)}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-3 gap-y-1.5">
        <span className="font-mono text-[9px] tracking-wider text-muted-foreground uppercase">
          Provider
        </span>
        <span className="w-7 text-right font-mono text-[9px] tracking-wider text-muted-foreground uppercase">
          %
        </span>
        <span className="w-16 text-right font-mono text-[9px] tracking-wider text-muted-foreground uppercase">
          Tokens
        </span>
        <span className="w-16 text-right font-mono text-[9px] tracking-wider text-muted-foreground uppercase">
          USD
        </span>
        {breakdown.map((provider) => (
          <div key={provider.id} className="contents">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2 shrink-0 rounded-xs"
                style={{ backgroundColor: provider.color }}
              />
              <span className="truncate text-muted-foreground">{provider.label}</span>
            </span>
            <span className="text-right font-mono text-[10px] text-muted-foreground">
              {formatPercent(totalTokens > 0 ? provider.tokens / totalTokens : 0, 0)}
            </span>
            <span className="text-right font-mono text-foreground">
              {formatTokensCompact(provider.tokens)}
            </span>
            <span className="text-right font-mono text-[11px] text-muted-foreground">
              {formatUsdPrecise(provider.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendCard({ view, granularity, onGranularityChange }: TrendCardProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const config: ChartConfig = Object.fromEntries(
    view.providers.map((provider) => [
      `${provider.id}__tokens`,
      { label: provider.label, color: provider.color },
    ]),
  );
  const isMonthly = view.granularity === 'monthly';
  const pointCount = view.trend.length;
  const totalTokens = view.totals.promptTokens + view.totals.completionTokens;
  const isEmpty = view.totals.requests === 0;
  const chartSummary = `${isMonthly ? 'Monthly' : 'Daily'} token usage by provider over ${getRangeLabel(view.range)}. Total ${formatTokensCompact(totalTokens)} tokens across ${view.totals.requests.toLocaleString()} requests.`;

  useEffect(() => {
    setActiveIndex(null);
  }, [view.range, granularity]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (pointCount === 0) return;
    if (event.key === 'ArrowRight') {
      setActiveIndex((current) => (current === null ? 0 : (current + 1) % pointCount));
    } else if (event.key === 'ArrowLeft') {
      setActiveIndex((current) =>
        current === null ? pointCount - 1 : (current - 1 + pointCount) % pointCount,
      );
    } else if (event.key === 'Enter') {
      setActiveIndex((current) => (current === null ? 0 : null));
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle className="font-display text-base tracking-tight">Burn by Period</CardTitle>
          <CardDescription className="font-mono text-[11px]">
            Tokens by {isMonthly ? 'month' : 'day'} · {getRangeLabel(view.range)}
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-border/70 bg-background p-0.5">
            {GRANULARITY_OPTIONS.map((option) => (
              <Button
                key={option.key}
                type="button"
                variant={granularity === option.key ? 'default' : 'ghost'}
                size="sm"
                aria-pressed={granularity === option.key}
                title={option.title}
                onClick={() => onGranularityChange(option.key)}
                className={cn(
                  'h-6 px-2.5 font-mono text-[11px]',
                  granularity === option.key
                    ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="relative">
          <ChartContainer
            config={config}
            className="h-79.5 w-full aspect-auto [&_.recharts-wrapper]:outline-none [&_.recharts-wrapper:focus-visible]:outline-2 [&_.recharts-wrapper:focus-visible]:outline-offset-2 [&_.recharts-wrapper:focus-visible]:outline-ring"
            onFocus={() => setActiveIndex((current) => current ?? 0)}
            onBlur={() => setActiveIndex(null)}
            onKeyDown={handleKeyDown}
          >
            <BarChart
              key={`${view.range}-${view.granularity}`}
              data={view.trend}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              barCategoryGap={isMonthly ? '28%' : '18%'}
              title="Burn by Period"
              desc={chartSummary}
              aria-label={chartSummary}
              onMouseMove={(state) => {
                const index = state.activeTooltipIndex;
                if (index === undefined || index === null) return;
                const numericIndex = Number(index);
                if (Number.isFinite(numericIndex)) setActiveIndex(numericIndex);
              }}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.55} />
              <XAxis
                dataKey="key"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={28}
                tickFormatter={(value) =>
                  isMonthly ? formatMonthShort(String(value)) : formatDayShort(String(value))
                }
                tick={{
                  fill: 'var(--muted-foreground)',
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                }}
              />
              <YAxis
                width={60}
                scale={isMonthly ? 'auto' : 'sqrt'}
                tickLine={false}
                axisLine={false}
                tickMargin={6}
                tickFormatter={(value) => formatTokensCompact(Number(value))}
                tick={{
                  fill: 'var(--muted-foreground)',
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                }}
              />
              <ChartTooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                content={(props) => (
                  <TrendTooltip {...props} providers={view.providers} isMonthly={isMonthly} />
                )}
              />
              {view.providers.map((provider, index) => (
                <Bar
                  key={provider.id}
                  dataKey={`${provider.id}__tokens`}
                  stackId="burn"
                  fill={`var(--color-${provider.id}__tokens)`}
                  maxBarSize={isMonthly ? 64 : 24}
                  radius={index === view.providers.length - 1 ? [3, 3, 0, 0] : 0}
                  shape={(props: BarShapeProps) => (
                    <TrendBarShape {...props} activeIndex={activeIndex} />
                  )}
                  animationBegin={index * 40}
                  animationDuration={isMonthly ? 620 : 480}
                  animationEasing="cubic-bezier(0.16, 1, 0.3, 1)"
                  isAnimationActive="auto"
                />
              ))}
              <ChartLegend content={<ChartLegendContent className="flex-wrap" />} />
            </BarChart>
          </ChartContainer>
          {isEmpty ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="rounded-md border border-border/70 bg-card/90 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                No requests in this window
              </span>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
