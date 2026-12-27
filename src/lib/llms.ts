import {
  SITE_AUTHOR,
  SITE_AUTHOR_URL,
  SITE_DESCRIPTION,
  SITE_HANDLE,
  SITE_INSTAGRAM_HANDLE,
  SITE_INSTAGRAM_URL,
  SITE_LINKEDIN_HANDLE,
  SITE_LINKEDIN_URL,
  buildAbsoluteUrl,
  resolveSiteOrigin,
} from './seo';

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
    '## Overview',
    '',
    '- Burn is a free AI token usage dashboard by Dito Rifki Irawan (Caseinn) that answers where AI tokens and spend go across providers and models.',
    '- It tracks prompt tokens, completion tokens, cached tokens, total tokens, requests (calls), USD cost, provider share, a top-5 model leaderboard, a weekday-by-hour usage rhythm in WIB (UTC+7), and the 7-day token delta.',
    '- Time ranges: ALL, 12M (365 days), 90D, and 30D. Chart granularity: monthly or daily.',
    '',
    '## Dashboard',
    '',
    `- [Burn dashboard](${buildAbsoluteUrl(origin, '/')}): See where your tokens burn. Server-rendered AI token usage dashboard whose filters sync to the \`range\` and \`granularity\` URL query params.`,
    `- [Usage API](${buildAbsoluteUrl(origin, '/api/usage')}): Returns computed totals, provider rows, model rows, chart points, and rhythm cells for the selected range. Never exposes the raw snapshot.`,
    '',
    '## Data',
    '',
    '- Source: usage synced from a local 9router database, grouped by WIB (UTC+7) date and hour.',
    '- Storage: a private snapshot is uploaded to Vercel Blob and refreshed at 09:00, 12:00, and 16:00 WIB. The raw snapshot is never served publicly.',
    '- Model merge: model names are keyed by the segment after the last `/`; suffixes such as `:free` stay separate.',
    '- API query: `/api/usage?range=all|12m|90d|30d&granularity=monthly|daily`.',
    '',
    '## FAQ',
    '',
    '- What is Burn? An open-source AI token usage dashboard that shows where tokens burn across LLM providers and models.',
    '- What does Burn track? Prompt, completion, cached, and total tokens, requests, USD cost, provider and model breakdowns, and a weekday-by-hour WIB rhythm.',
    '- Which time ranges are available? All recorded days, the last 12 months, the last 90 days, or the last 30 days, charted monthly or daily.',
    '- Where does the data come from? Personal usage exported from a local 9router database and stored as a private Vercel Blob snapshot.',
    `- Who built Burn? ${SITE_AUTHOR}, online as ${SITE_HANDLE} (GitHub: ${SITE_AUTHOR_URL}).`,
    '',
    '## Author',
    '',
    `- Built by ${SITE_AUTHOR}, online as ${SITE_HANDLE} (GitHub: ${SITE_AUTHOR_URL}).`,
    `- Instagram: ${SITE_INSTAGRAM_URL} (${SITE_INSTAGRAM_HANDLE}).`,
    `- LinkedIn: ${SITE_LINKEDIN_URL} (${SITE_LINKEDIN_HANDLE}).`,
    '- The dashboard and 404 page include footer links to these social profiles.',
    '',
    '## Optional',
    '',
    `- [Sitemap](${buildAbsoluteUrl(origin, '/sitemap-index.xml')})`,
    `- [Robots](${buildAbsoluteUrl(origin, '/robots.txt')})`,
    '',
  ];
  return lines.join('\n');
}

/**
 * Builds the llms.txt response for the configured site origin.
 *
 * @param site - Configured Astro site URL, if any.
 * @returns Markdown response containing the llms.txt document.
 */
export function createLlmsTxtResponse(site: URL | undefined): Response {
  const origin = resolveSiteOrigin(site);
  return new Response(buildLlmsTxt(origin), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
