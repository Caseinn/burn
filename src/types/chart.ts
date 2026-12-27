import type * as React from 'react';

/**
 * Maps chart series keys to labels, colors, and optional icons.
 */
export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    { color?: string; theme?: never } | { color?: never; theme: Record<'light' | 'dark', string> }
  )
>;
