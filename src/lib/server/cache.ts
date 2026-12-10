import type { Config } from '@sveltejs/adapter-vercel';
import { dev } from '$app/env';
import * as privateEnv from '$app/env/private';
import { createLogger } from '#lib/utils/logger.ts';

const log = createLogger('Cache');

const MIN_BYPASS_TOKEN_LENGTH = 32;
const ISR_EXPIRATION_SECONDS = 3600;
const REVALIDATE_TIMEOUT_MS = 5000;

/**
 * Local dev headers prevent browser disk caches (notably Firefox RFC 5861
 * stale-while-revalidate) from serving stale SSR HTML against hot-reloaded client JS.
 */
export const DEV_NO_STORE_HEADERS: Record<string, string> = {
	'cache-control': 'no-store'
};

/**
 * Reads and validates the Vercel ISR on-demand revalidation bypass token.
 * Vercel requires `bypassToken` to be at least 32 characters when provided.
 */
export function getIsrBypassToken(): string | undefined {
	const envMap = privateEnv as Record<string, string | undefined>;
	const raw = envMap.ISR_BYPASS_TOKEN ?? process.env.ISR_BYPASS_TOKEN;
	const token = raw?.trim();
	if (!token || token.length < MIN_BYPASS_TOKEN_LENGTH || token.includes('your-')) {
		return undefined;
	}
	return token;
}

/**
 * Shared Vercel ISR route config for public portfolio routes (`/` and `/projects/[slug]`).
 * Uses a 1-hour fallback expiration and supports instant on-demand revalidation via `bypassToken`.
 */
export function getPublicIsrConfig(): Config {
	const bypassToken = getIsrBypassToken();
	return {
		isr: {
			expiration: ISR_EXPIRATION_SECONDS,
			...(bypassToken ? { bypassToken } : {})
		}
	};
}

function resolveRevalidateOrigin(originOverride?: string): string {
	const envMap = privateEnv as Record<string, string | undefined>;
	const raw = originOverride || envMap.ORIGIN || process.env.ORIGIN || '';
	return raw.trim().replace(/\/+$/, '');
}

/**
 * Triggers Vercel ISR on-demand revalidation for the specified public paths.
 * Safe no-op in local dev or when `ISR_BYPASS_TOKEN` is not configured.
 * Errors are logged and never thrown so admin mutations remain resilient.
 */
export async function revalidatePublicPages(
	paths: readonly string[] = ['/'],
	originOverride?: string
): Promise<void> {
	if (dev) return;

	const bypassToken = getIsrBypassToken();
	if (!bypassToken) {
		log.warn('Skipping ISR revalidation: ISR_BYPASS_TOKEN is not configured (>= 32 chars)');
		return;
	}

	const origin = resolveRevalidateOrigin(originOverride);
	if (!origin) {
		log.warn('Skipping ISR revalidation: unable to resolve application origin');
		return;
	}

	const uniquePaths = Array.from(
		new Set(paths.map((p) => (p.startsWith('/') ? p : `/${p}`)))
	);

	const results = await Promise.allSettled(
		uniquePaths.map(async (pathname) => {
			const res = await fetch(`${origin}${pathname}`, {
				method: 'GET',
				headers: {
					'x-prerender-revalidate': bypassToken
				},
				cache: 'no-store',
				signal: AbortSignal.timeout(REVALIDATE_TIMEOUT_MS)
			});

			if (!res.ok && res.status !== 404) {
				throw new Error(`HTTP ${res.status} for ${pathname}`);
			}
		})
	);

	const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
	if (failed.length > 0) {
		log.warn(
			`ISR revalidation completed with ${failed.length}/${uniquePaths.length} error(s):`,
			failed.map((f) => (f.reason instanceof Error ? f.reason.message : String(f.reason)))
		);
	} else {
		log.info(`ISR revalidated ${uniquePaths.length} path(s): ${uniquePaths.join(', ')}`);
	}
}
