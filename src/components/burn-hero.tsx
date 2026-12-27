import { ArrowDownRight, ArrowUpRight, Moon, Sun } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { useCountUp } from '@/hooks/use-count-up';
import {
  getNextTheme,
  getSignedTokenDelta,
  getTokenBreakdown,
  getTokenDeltaDirection,
  getTotalTokens,
} from '@/lib/dashboard';
import { formatInteger, formatPercent, formatTokensCompact, formatUsd } from '@/lib/format';
import { getRangeLabel } from '@/lib/usage';
import { cn } from '@/lib/utils';
import type { BurnHeroProps } from '@/types/dashboard';
import { RangeFilter } from './range-filter';

export function BurnHero({
  totals,
  range,
  onRangeChange,
  recentTokenDelta,
  theme,
  onToggleTheme,
}: BurnHeroProps) {
  const totalTokens = getTotalTokens(totals);
  const animatedTokens = useCountUp(totalTokens);
  const deltaDirection = getTokenDeltaDirection(recentTokenDelta);
  const isDown = deltaDirection === 'down';
  const isUp = deltaDirection === 'up';
  const nextTheme = getNextTheme(theme);
  const signedDelta = getSignedTokenDelta(recentTokenDelta);
  const breakdown = getTokenBreakdown(totals);

  return (
    <section className="pt-6 sm:pt-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 sm:flex-1">
          <h1 className="font-display text-base font-medium tracking-tight text-foreground">
            See Where Your AI Tokens Burn
          </h1>
          <div className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
            Burn · {getRangeLabel(range)}
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={(event) => onToggleTheme({ x: event.clientX, y: event.clientY })}
          aria-label={`Switch to ${nextTheme} theme`}
          className="order-2 border border-border/70 bg-card sm:order-3"
        >
          {theme === 'dark' ? (
            <Sun size={15} aria-hidden="true" />
          ) : (
            <Moon size={15} aria-hidden="true" />
          )}
        </Button>
        <div className="order-3 w-full sm:order-2 sm:w-auto">
          <RangeFilter range={range} onRangeChange={onRangeChange} />
        </div>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-[clamp(2.65rem,10vw,9rem)] leading-[0.88] font-medium tracking-[-0.07em] text-foreground">
            {formatInteger(animatedTokens)}
          </span>
          <span className="font-mono text-xs text-muted-foreground">tokens</span>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{formatUsd(totals.cost)}</span>
          <span className="h-3 w-px bg-border" aria-hidden="true" />
          {recentTokenDelta !== null ? (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]',
                isDown
                  ? 'bg-success/10 text-success'
                  : isUp
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-muted text-muted-foreground',
              )}
            >
              {isDown ? (
                <ArrowDownRight size={12} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={12} aria-hidden="true" />
              )}
              {signedDelta}
            </span>
          ) : null}
          <span>tokens last 7 days</span>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-x-4 font-mono sm:mt-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2">
          {breakdown.map((item) => (
            <div key={item.key} className="flex items-center gap-4">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-1.5">
                <dt className="text-[10px] tracking-wider text-muted-foreground uppercase">
                  {item.label}
                </dt>
                <dd className="text-sm font-medium text-foreground">
                  {formatTokensCompact(item.value)}
                </dd>
                <dd className="text-[10px] text-muted-foreground">
                  {formatPercent(item.share, 2)}
                </dd>
              </div>
              {item.key !== 'output' ? (
                <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />
              ) : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
