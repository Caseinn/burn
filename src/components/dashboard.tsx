import { Button } from '@/components/ui/button';
import { useDashboard } from '@/hooks/use-dashboard';
import { useTheme } from '@/hooks/use-theme';
import { BurnHero } from './burn-hero';
import { DashboardFooter } from './dashboard-footer';
import { DashboardLoading } from './dashboard-loading';
import { ModelsCard } from './models-card';
import { RhythmCard } from './rhythm-card';
import { TrendCard } from './trend-card';

import type { DashboardResponse } from '@/types/usage';

interface DashboardProps {
  initialResponse?: DashboardResponse | null;
}

export default function Dashboard({ initialResponse = null }: DashboardProps) {
  const { theme, toggleTheme } = useTheme();
  const {
    range,
    granularity,
    setRange,
    setGranularity,
    view,
    generatedAt,
    status,
    isFetching,
    error,
    retry,
  } = useDashboard(initialResponse);

  if (!view || !generatedAt) {
    if (status === 'error') {
      return (
        <main className="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-4">
          <section
            role="alert"
            className="flex w-full max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card px-6 py-8 text-center"
          >
            <h1 className="font-display text-base tracking-tight">Could not load usage data</h1>
            <p className="text-sm text-muted-foreground">
              {error ?? 'The usage snapshot is unavailable right now.'}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
          </section>
        </main>
      );
    }
    return <DashboardLoading />;
  }

  return (
    <main
      aria-busy={isFetching}
      className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-5 sm:px-6 lg:px-8 lg:pb-7"
    >
      <BurnHero
        totals={view.totals}
        range={range}
        onRangeChange={setRange}
        recentTokenDelta={view.recentTokenDelta}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {status === 'error' ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 font-mono text-[11px] text-muted-foreground"
        >
          <span>Could not refresh. Showing the last loaded data.</span>
          <Button type="button" variant="outline" size="sm" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : null}

      <TrendCard view={view} granularity={granularity} onGranularityChange={setGranularity} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <RhythmCard view={view} />
        <ModelsCard view={view} />
      </div>

      <DashboardFooter generatedAt={generatedAt} isFetching={isFetching} />
    </main>
  );
}
