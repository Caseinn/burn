import type { SeoData } from '../types/seo';

/**
 * Human-readable site name used in titles, metadata, and structured data.
 */
export const SITE_NAME = 'Burn';

/**
 * Author credited in site metadata and structured data.
 */
export const SITE_AUTHOR = 'Dito Rifki Irawan';

/**
 * Online handle credited alongside the author name.
 */
export const SITE_HANDLE = 'Caseinn';

/**
 * GitHub profile URL for the author.
 */
export const SITE_AUTHOR_URL = 'https://github.com/Caseinn';

/**
 * Instagram profile URL for the author.
 */
export const SITE_INSTAGRAM_URL = 'https://instagram.com/ditorifkii';

/**
 * Instagram handle for the author.
 */
export const SITE_INSTAGRAM_HANDLE = 'ditorifkii';

/**
 * LinkedIn profile URL for the author.
 */
export const SITE_LINKEDIN_URL = 'https://linkedin.com/in/ditorifki';

/**
 * LinkedIn handle for the author.
 */
export const SITE_LINKEDIN_HANDLE = 'ditorifki';

/**
 * Personal site URL for the author.
 */
export const SITE_AUTHOR_SITE = 'https://ditorifki.my.id';

/**
 * Short tagline used across metadata, previews, and documentation.
 */
export const SITE_TAGLINE = 'See where your tokens burn.';

/**
 * Page title shown in browser tabs and search results.
 */
export const SITE_TITLE = `Burn · AI token usage dashboard — ${SITE_TAGLINE.toLowerCase()}`;

/**
 * Description summarizing the dashboard for search and social previews.
 */
export const SITE_DESCRIPTION =
  'See where your tokens burn. AI token usage dashboard with tokens, calls, cost, providers, models, and weekday-by-hour rhythm. Built by Dito Rifki Irawan (Caseinn).';

/**
 * Fallback production origin used when no site URL is configured.
 */
export const DEFAULT_SITE_URL = 'https://burn.ditorifki.my.id';

/**
 * Social preview image path relative to the site root.
 */
export const OG_IMAGE_PATH = '/og-image.png';

const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;
const OG_IMAGE_ALT = 'Burn — AI token usage dashboard';
const LANGUAGE = 'en';

/**
 * Resolves the absolute site origin from Astro config, falling back to the production default.
 *
 * @param site - Site URL configured through Astro, if any.
 * @returns Site origin with no trailing slash.
 */
export function resolveSiteOrigin(site: URL | undefined): string {
  return (site ?? new URL(DEFAULT_SITE_URL)).origin;
}

/**
 * Builds an absolute URL for a root-relative path on the site.
 *
 * @param origin - Absolute site origin.
 * @param pathname - Root-relative path on the site.
 * @returns Absolute URL without query string or hash.
 */
export function buildAbsoluteUrl(origin: string, pathname: string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(normalizedPath, origin).href;
}

function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/**
 * Creates all head metadata for the dashboard page.
 *
 * @param site - Site URL configured through Astro, if any.
 * @param pathname - Root-relative path used for the canonical URL.
 * @returns SEO values consumed by the head component.
 */
export function createSeoData(site: URL | undefined, pathname = '/'): SeoData {
  const origin = resolveSiteOrigin(site);
  const canonicalUrl = buildAbsoluteUrl(origin, pathname);
  const imageUrl = buildAbsoluteUrl(origin, OG_IMAGE_PATH);
  const jsonLd = serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: canonicalUrl,
    description: SITE_DESCRIPTION,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    inLanguage: LANGUAGE,
    isAccessibleForFree: true,
    author: {
      '@type': 'Person',
      name: SITE_AUTHOR,
      alternateName: SITE_HANDLE,
      url: SITE_AUTHOR_URL,
      sameAs: [SITE_AUTHOR_URL, SITE_AUTHOR_SITE, SITE_INSTAGRAM_URL, SITE_LINKEDIN_URL],
    },
    creator: {
      '@type': 'Person',
      name: SITE_AUTHOR,
      alternateName: SITE_HANDLE,
      url: SITE_AUTHOR_URL,
    },
    publisher: {
      '@type': 'Person',
      name: SITE_AUTHOR,
      alternateName: SITE_HANDLE,
      url: SITE_AUTHOR_URL,
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  });

  return {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    canonicalUrl,
    imageUrl,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    imageAlt: OG_IMAGE_ALT,
    jsonLd,
    author: SITE_AUTHOR,
  };
}

/**
 * Creates head metadata for the custom 404 page.
 *
 * @param site - Site URL configured through Astro, if any.
 * @returns SEO values with noindex robots metadata.
 */
export function createNotFoundSeoData(site: URL | undefined): SeoData {
  const origin = resolveSiteOrigin(site);
  const canonicalUrl = buildAbsoluteUrl(origin, '/404');
  const imageUrl = buildAbsoluteUrl(origin, OG_IMAGE_PATH);
  const description = 'The page you requested does not exist or has moved.';
  const jsonLd = serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Page not found · Burn',
    url: canonicalUrl,
    description,
    inLanguage: LANGUAGE,
  });

  return {
    title: 'Page Not Found · Burn',
    description,
    siteName: SITE_NAME,
    canonicalUrl,
    imageUrl,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    imageAlt: OG_IMAGE_ALT,
    jsonLd,
    author: SITE_AUTHOR,
    robots: 'noindex, follow',
  };
}

/**
 * Builds robots.txt content that points crawlers to the sitemap index.
 *
 * @param sitemapUrl - Absolute URL of the sitemap index.
 * @returns robots.txt body.
 */
export function buildRobotsTxt(sitemapUrl: string): string {
  return ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${sitemapUrl}`, ''].join(
    '\n',
  );
}

/**
 * Builds the robots.txt response for the configured site origin.
 *
 * @param site - Configured Astro site URL, if any.
 * @returns Plain-text robots response pointing at the sitemap.
 */
export function createRobotsResponse(site: URL | undefined): Response {
  const origin = resolveSiteOrigin(site);
  const sitemapUrl = buildAbsoluteUrl(origin, '/sitemap-index.xml');
  return new Response(buildRobotsTxt(sitemapUrl), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
