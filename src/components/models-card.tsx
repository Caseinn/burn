import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatInteger, formatPercent, formatTokensCompact } from '@/lib/format';
import { formatTokenBreakdown, getFeaturedModels, getModelTokenBreakdown } from '@/lib/dashboard';
import { getRangeLabel } from '@/lib/usage';
import type { ModelsCardProps } from '@/types/dashboard';

export function ModelsCard({ view }: ModelsCardProps) {
  const models = getFeaturedModels(view.models);

  return (
    <Card className="xl:col-span-6">
      <CardHeader>
        <CardTitle className="font-display text-base tracking-tight">Model Leaderboard</CardTitle>
        <CardDescription className="font-mono text-[11px]">
          Top 5 models by tokens · {getRangeLabel(view.range)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead
                scope="col"
                className="h-8 px-1 font-mono text-[10px] tracking-wider uppercase"
              >
                Model
              </TableHead>
              <TableHead
                scope="col"
                className="h-8 px-1 text-right font-mono text-[10px] tracking-wider uppercase"
              >
                Tokens
              </TableHead>
              <TableHead
                scope="col"
                className="h-8 px-1 text-right font-mono text-[10px] tracking-wider uppercase"
              >
                Share
              </TableHead>
            </TableRow>
          </TableHeader>
          {models.length === 0 ? (
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={3}
                  className="px-1 py-8 text-center font-mono text-xs text-muted-foreground"
                >
                  No models in this window
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            <TableBody>
              {models.map((model) => (
                <TableRow key={model.model}>
                  <TableCell className="px-1 py-2.5">
                    <div
                      className="truncate font-mono text-[11px] text-foreground"
                      title={model.model}
                    >
                      {model.label}
                    </div>
                    <div className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      {model.providerLabel} · {formatInteger(model.requests)} calls
                    </div>
                  </TableCell>
                  <TableCell className="px-1 py-2.5 text-right font-mono text-[11px] font-medium whitespace-nowrap">
                    <div>{formatTokensCompact(model.tokens)}</div>
                    <div className="mt-0.5 text-[9px] font-normal text-muted-foreground">
                      {formatTokenBreakdown(getModelTokenBreakdown(model))}
                    </div>
                  </TableCell>
                  <TableCell className="px-1 py-2.5 text-right font-mono text-[10px] text-muted-foreground">
                    {formatPercent(model.share, 1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          )}
        </Table>
      </CardContent>
    </Card>
  );
}
