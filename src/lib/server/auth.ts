import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/env';
import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { ADMIN_HINT_COOKIE_NAME } from '#lib/constants/auth.ts';
import { db } from '#lib/server/db/index.ts';

const normalizedOrigin = ORIGIN.trim().replace(/\/+$/, '');
const ADMIN_HINT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export const auth = betterAuth({
	baseURL: normalizedOrigin,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'pg' }),
	emailAndPassword: { enabled: true },
	plugins: [
		sveltekitCookies(getRequestEvent) // make sure this is the last plugin in the array
	]
});

export function setAdminHintCookie(cookies: Cookies): void {
	cookies.set(ADMIN_HINT_COOKIE_NAME, '1', {
		path: '/',
		httpOnly: false,
		sameSite: 'lax',
		secure: !dev,
		maxAge: ADMIN_HINT_MAX_AGE_SECONDS
	});
}

export function clearAdminHintCookie(cookies: Cookies): void {
	cookies.delete(ADMIN_HINT_COOKIE_NAME, {
		path: '/'
	});
}
