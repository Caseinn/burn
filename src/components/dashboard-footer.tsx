import { formatWibTimestamp } from '@/lib/format';
import type { DashboardFooterProps } from '@/types/dashboard';

export function DashboardFooter({ generatedAt, isFetching }: DashboardFooterProps) {
  return (
    <footer className="border-t border-border/60 pt-4 font-mono text-[10px] text-muted-foreground">
      <span>Private cloud snapshot · updated {formatWibTimestamp(generatedAt)}</span>
      {isFetching ? (
        <span role="status" aria-live="polite" className="animate-pulse motion-reduce:animate-none">
          {' '}
          · refreshing...
        </span>
      ) : null}
    </footer>
  );
}
