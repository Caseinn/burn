import { SITE_DESCRIPTION, buildAbsoluteUrl } from './seo';

/**
 * Builds the llms.txt markdown document describing the dashboard for AI agents.
 *
 * @param origin - Absolute site origin.
 * @returns Markdown body following the llms.txt proposal.
 */
export function buildLlmsTxt(origin: string): string {
  const lines = [
    '# Burn',
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## Dashboard',
    '',
    `- [Burn dashboard](${buildAbsoluteUrl(origin, '/')}): See where your tokens burn. Live AI token usage dashboard with 30D, 90D, 12M, and ALL ranges. Filters sync to the \`range\` and \`granularity\` URL query params.`,
    `- [Usage API](${buildAbsoluteUrl(origin, '/api/usage')}): Returns computed totals, provider rows, model rows, chart points, and rhythm cells for the selected range. Never exposes the raw snapshot.`,
    '',
    '## Data',
    '',
    '- Source: usage synced from a local 9router database, grouped by WIB (UTC+7) date and hour.',
    '- Sync: uploads a private snapshot to Vercel Blob at 09:00, 12:00, and 16:00 WIB.',
    '- Model merge: model names are keyed by the segment after the last `/`; suffixes such as `:free` stay separate.',
    '- API query: `/api/usage?range=all|12m|90d|30d&granularity=monthly|daily`.',
    '',
    '## Author',
    '',
    '- Built by Dito Rifki Irawan, online as Caseinn (GitHub: https://github.com/Caseinn).',
    '',
    '## Optional',
    '',
    `- [Sitemap](${buildAbsoluteUrl(origin, '/sitemap-index.xml')})`,
    `- [Robots](${buildAbsoluteUrl(origin, '/robots.txt')})`,
    '',
  ];
  return lines.join('\n');
}
