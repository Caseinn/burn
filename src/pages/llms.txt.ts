import type { APIRoute } from 'astro';
import { createLlmsTxtResponse } from '@/lib/llms';

export const prerender = true;

export const GET: APIRoute = ({ site }) => createLlmsTxtResponse(site);
