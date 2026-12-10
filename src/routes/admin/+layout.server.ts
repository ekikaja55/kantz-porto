import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { ADMIN_HINT_COOKIE_NAME } from '#lib/constants/auth';
import { setAdminHintCookie } from '#lib/server/auth';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, cookies, setHeaders }) => {
	setHeaders({
		'cache-control': 'no-store, max-age=0'
	});

	// Guard: check if session and user exist in locals (set by handleBetterAuth in hooks.server.ts)
	if (!locals.session || !locals.user) {
		redirect(303, resolve('/login'));
	}

	if (cookies.get(ADMIN_HINT_COOKIE_NAME) !== '1') {
		setAdminHintCookie(cookies);
	}

	return {
		user: locals.user
	};
};
