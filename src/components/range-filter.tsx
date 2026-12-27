import { Button } from '@/components/ui/button';
import { RANGE_OPTIONS } from '@/lib/usage';
import { cn } from '@/lib/utils';
import type { RangeFilterProps } from '@/types/dashboard';

export function RangeFilter({ range, onRangeChange }: RangeFilterProps) {
  return (
    <div className="grid w-full grid-cols-4 items-center rounded-lg border border-border/70 bg-background p-0.5 sm:flex sm:w-auto">
      {RANGE_OPTIONS.map((option) => (
        <Button
          key={option.key}
          type="button"
          variant={range === option.key ? 'default' : 'ghost'}
          size="sm"
          aria-pressed={range === option.key}
          title={option.title}
          onClick={() => onRangeChange(option.key)}
          className={cn(
            'h-8 px-2 font-mono text-[11px] tracking-wide sm:h-6',
            range === option.key
              ? 'bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
