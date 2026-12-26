import { Button } from '@/components/ui/button';
import { RANGE_OPTIONS } from '@/lib/usage';
import { cn } from '@/lib/utils';
import type { RangeKey } from '@/types/usage';

interface RangeFilterProps {
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
}

export function RangeFilter({ range, onRangeChange }: RangeFilterProps) {
  return (
    <div className="flex items-center rounded-lg border border-border/70 bg-background p-0.5">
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
            'h-6 px-2 font-mono text-[11px] tracking-wide',
            range === option.key
              ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
