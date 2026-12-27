import type { APIRoute } from 'astro';
import { createUsageResponse } from '@/lib/usage-response';

export const prerender = false;

export const GET: APIRoute = ({ url }) => createUsageResponse(url.search);
