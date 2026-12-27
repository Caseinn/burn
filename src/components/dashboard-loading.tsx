import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { BarProps } from '@/types/dashboard';

function Bar({ className }: BarProps) {
  return <div className={cn('rounded bg-muted', className)} />;
}

const MODEL_ROWS = [0, 1, 2, 3, 4];

export function DashboardLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading usage snapshot"
      className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-5 sm:px-6 lg:px-8 lg:pb-7"
    >
      <h1 className="sr-only">See Where Your AI Tokens Burn</h1>
      <div role="status" aria-live="polite" className="sr-only">
        Loading usage snapshot...
      </div>
      <div
        aria-hidden="true"
        className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none"
      >
        <section className="pt-6 sm:pt-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Bar className="h-3 w-28" />
            <div className="flex items-center gap-2">
              <Bar className="h-7 w-36 rounded-lg" />
              <Bar className="size-7 rounded-lg" />
            </div>
          </div>
          <Bar className="mt-4 h-[clamp(2.65rem,10vw,9rem)] w-72 max-w-full rounded-lg" />
          <div className="mt-5 flex items-center gap-3">
            <Bar className="h-4 w-16" />
            <span className="h-3 w-px bg-border" />
            <Bar className="h-4 w-14 rounded-full" />
            <Bar className="h-4 w-28" />
          </div>
        </section>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <Bar className="h-4 w-32" />
              <Bar className="h-3 w-48" />
            </div>
            <Bar className="h-7 w-40 rounded-lg" />
          </CardHeader>
          <CardContent>
            <Bar className="h-[318px] w-full rounded-lg bg-muted/60" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Card className="xl:col-span-6">
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <Bar className="h-4 w-28" />
                <Bar className="h-3 w-56" />
              </div>
              <div className="flex flex-col items-end gap-1">
                <Bar className="h-3 w-32" />
                <Bar className="h-3 w-40" />
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col">
              <div className="grid grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-1">
                <Bar className="h-2 w-6" />
                {Array.from({ length: 24 }, (_, hour) => (
                  <Bar
                    key={hour}
                    className={cn('h-2', hour % 3 === 0 ? 'opacity-80' : 'opacity-0')}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex flex-1 flex-col gap-1">
                {Array.from({ length: 7 }, (_, weekday) => (
                  <div
                    key={weekday}
                    className="grid flex-1 grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-1"
                  >
                    <Bar className="h-3 w-6 self-center" />
                    {Array.from({ length: 24 }, (_, hour) => (
                      <Bar key={hour} className="min-h-5 rounded-[3px] bg-muted/50" />
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-end gap-2">
                <Bar className="h-2 w-6" />
                <Bar className="h-2.5 w-24" />
                <Bar className="h-2 w-7" />
              </div>
            </CardContent>
          </Card>

          <Card className="xl:col-span-6">
            <CardHeader>
              <Bar className="h-4 w-36" />
              <Bar className="mt-1 h-3 w-48" />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-border/60 pb-2">
                <Bar className="h-2.5 w-12" />
                <Bar className="h-2.5 w-12" />
                <Bar className="h-2.5 w-10" />
              </div>
              <div className="divide-y divide-border/60">
                {MODEL_ROWS.map((row) => (
                  <div
                    key={row}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 py-2.5"
                  >
                    <div className="space-y-1">
                      <Bar className="h-3 w-32" />
                      <Bar className="h-2.5 w-24" />
                    </div>
                    <Bar className="h-3 w-12" />
                    <Bar className="h-2.5 w-10" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Bar className="h-3 w-56 self-start" />
      </div>
    </main>
  );
}
