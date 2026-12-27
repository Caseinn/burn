import { formatWibTimestamp } from '@/lib/format';
import type { DashboardFooterProps } from '@/types/dashboard';
import { SocialLinks } from './social-links';

export function DashboardFooter({ generatedAt, isFetching }: DashboardFooterProps) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border/60 pt-4 font-mono text-[10px] text-muted-foreground">
      <span>
        Private cloud snapshot · updated {formatWibTimestamp(generatedAt)}
        {isFetching ? (
          <span
            role="status"
            aria-live="polite"
            className="animate-pulse motion-reduce:animate-none"
          >
            {' '}
            · refreshing...
          </span>
        ) : null}
      </span>
      <SocialLinks />
    </footer>
  );
}
