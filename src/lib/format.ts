/**
 * Formats a whole US dollar amount for display.
 *
 * @param value - Dollar amount.
 * @returns Currency string such as `$1,530.50`.
 */
export function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats a dollar amount with extra precision for tiny values.
 *
 * @param value - Dollar amount.
 * @returns Currency string with up to four decimals for values below one dollar.
 */
export function formatUsdPrecise(value: number): string {
  if (value === 0) return '$0.00';
  if (Math.abs(value) < 0.01) {
    return `$${value.toFixed(4)}`;
  }
  return formatUsd(value);
}

/**
 * Formats a dollar value in compact notation for chart axes.
 *
 * @param value - Dollar amount.
 * @returns Compact currency string such as `$1.2k`.
 */
export function formatUsdCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Formats a token count in compact K/M/B/T notation with two decimals.
 *
 * @param value - Number of tokens.
 * @returns Compact token string such as `1.23B` or `486.50M`.
 */
export function formatTokensCompact(value: number): string {
  if (value === 0) return '0';
  const absolute = Math.abs(value);
  if (absolute < 1_000) return formatInteger(value);

  const units = [
    { size: 1_000_000_000_000, suffix: 'T' },
    { size: 1_000_000_000, suffix: 'B' },
    { size: 1_000_000, suffix: 'M' },
    { size: 1_000, suffix: 'K' },
  ];
  const unit = units.find((candidate) => absolute >= candidate.size) ?? units[units.length - 1];
  return `${(value / unit.size).toFixed(2)}${unit.suffix}`;
}

/**
 * Formats a token count with thousands separators.
 *
 * @param value - Number of tokens.
 * @returns Grouped integer string.
 */
export function formatInteger(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

/**
 * Formats a ratio as a percentage.
 *
 * @param value - Ratio from zero to one.
 * @param digits - Number of fraction digits.
 * @returns Percentage string such as `64.4%`.
 */
export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

function parseCalendarDate(date: string): Date {
  return new Date(`${date}T12:00:00.000Z`);
}

/**
 * Formats a WIB calendar date as a short label.
 *
 * @param date - Calendar date in `YYYY-MM-DD` form.
 * @returns Label such as `Dec 26`.
 */
export function formatDayShort(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parseCalendarDate(date));
}

/**
 * Formats a WIB calendar date as a long label.
 *
 * @param date - Calendar date in `YYYY-MM-DD` form.
 * @returns Label such as `Sat, Dec 26, 2026`.
 */
export function formatDayLong(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parseCalendarDate(date));
}

/**
 * Formats a `YYYY-MM` month key as a short label.
 *
 * @param monthKey - Month key in `YYYY-MM` form.
 * @returns Label such as `Aug`.
 */
export function formatMonthShort(monthKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${monthKey}-01T12:00:00.000Z`));
}

/**
 * Formats a `YYYY-MM` month key as a long label.
 *
 * @param monthKey - Month key in `YYYY-MM` form.
 * @returns Label such as `August 2026`.
 */
export function formatMonthLong(monthKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${monthKey}-01T12:00:00.000Z`));
}

/**
 * Formats a WIB hour as a compact time-of-day label.
 *
 * @param hour - Hour from zero to twenty-three.
 * @returns Left-padded hour label.
 */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

/**
 * Formats an ISO timestamp as a compact WIB date and time label.
 *
 * @param iso - ISO timestamp.
 * @returns Label such as `Dec 26, 17:03 WIB`.
 */
export function formatWibTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(date);
  return `${formatted} WIB`;
}
