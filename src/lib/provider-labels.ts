/**
 * Display labels for provider identifiers that do not humanize well from their raw value.
 */
export const PROVIDER_LABEL_OVERRIDES: Record<string, string> = {
  commandcode: 'CommandCode',
  cline: 'Cline',
  openrouter: 'OpenRouter',
  opencode: 'OpenCode',
  sumopod: 'SumoPod',
  'vercel-ai-gateway': 'Vercel AI Gateway',
};

function humanizeSlug(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Resolves a display label for a provider from its identifier and stored label.
 *
 * @param id - Provider identifier.
 * @param storedLabel - Label stored in the usage snapshot.
 * @returns Human-readable provider label.
 */
export function getProviderLabel(id: string, storedLabel?: string): string {
  const override = PROVIDER_LABEL_OVERRIDES[id];
  if (override) return override;
  if (storedLabel && storedLabel !== id) return storedLabel;
  return humanizeSlug(id) || 'Unknown';
}
