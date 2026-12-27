import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  getRhythmActiveLabel,
  getRhythmCellColor,
  getRhythmCellDetail,
  getRhythmSummary,
} from '@/lib/dashboard';
import { getRangeLabel, getRhythmPeak, WEEKDAY_LABELS } from '@/lib/usage';
import { cn } from '@/lib/utils';
import type { RhythmCardProps, RhythmCellRef } from '@/types/dashboard';

export function RhythmCard({ view }: RhythmCardProps) {
  const [hovered, setHovered] = useState<RhythmCellRef | null>(null);
  const grid = view.rhythm;
  const peak = getRhythmPeak(grid);
  const maxTokens = peak?.cell.tokens ?? 0;
  const activeCell = hovered ? grid[hovered.weekday][hovered.hour] : peak?.cell;
  const activeLabel = getRhythmActiveLabel(hovered, peak);
  const summary = getRhythmSummary(view, peak);

  return (
    <Card className="xl:col-span-6">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle className="font-display text-base tracking-tight">Burn Rhythm</CardTitle>
          <CardDescription className="font-mono text-[11px]">
            Avg tokens by weekday and hour (WIB) · {getRangeLabel(view.range)}
          </CardDescription>
        </div>
        <div className="rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5 text-right">
          <div className="font-mono text-[10px] tracking-wide text-muted-foreground">
            {activeLabel}
          </div>
          <div className="mt-0.5 font-mono text-xs font-medium">
            {getRhythmCellDetail(activeCell)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col pb-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="grid grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-1">
              <span className="font-mono text-[9px] text-muted-foreground/70">WIB</span>
              {Array.from({ length: 24 }, (_, hour) => (
                <span
                  key={hour}
                  className="text-center font-mono text-[9px] text-muted-foreground/80"
                >
                  {hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}
                </span>
              ))}
            </div>

            <div
              role="img"
              aria-label={summary}
              className="mt-1.5 flex flex-1 flex-col gap-1"
              onMouseLeave={() => setHovered(null)}
            >
              {grid.map((hours, weekday) => (
                <div
                  key={weekday}
                  className="grid flex-1 grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-1"
                >
                  <span className="self-center font-mono text-[10px] text-muted-foreground">
                    {WEEKDAY_LABELS[weekday]}
                  </span>
                  {hours.map((cell, hour) => {
                    const isHovered = hovered?.weekday === weekday && hovered?.hour === hour;
                    return (
                      <div
                        key={hour}
                        onMouseEnter={() => setHovered({ weekday, hour })}
                        className={cn(
                          'min-h-5 rounded-[3px] transition-[transform,border-color] duration-100',
                          cell.tokens > 0 ? '' : 'bg-(--heat-base)',
                          isHovered && 'scale-[1.12] border border-foreground/80',
                        )}
                        style={
                          cell.tokens > 0
                            ? { backgroundColor: getRhythmCellColor(cell.tokens, maxTokens) }
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 font-mono text-[10px] text-muted-foreground">
              <span>Low</span>
              <div className="flex gap-1">
                {[14, 32, 55, 78, 100].map((percent) => (
                  <span
                    key={percent}
                    className="h-2.5 w-3 rounded-xs"
                    style={{
                      backgroundColor: `color-mix(in oklab, var(--chart-1) ${percent}%, var(--heat-base))`,
                    }}
                  />
                ))}
              </div>
              <span>High</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
