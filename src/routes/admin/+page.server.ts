import { redirect, fail } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { auth, clearAdminHintCookie } from '#lib/server/auth';
import { getAnalyticsSummary } from '#lib/server/redis';
import {
	getAdminProjects,
	getProjectById,
	toggleProjectPublished,
	deleteProject,
	revalidateProjectRoutes
} from '#lib/server/projects';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async () => {
	const [analytics, projects] = await Promise.all([
		getAnalyticsSummary(),
		getAdminProjects()
	]);

	return {
		analytics,
		projects
	};
};

export const actions: Actions = {
	logout: async ({ request, cookies }) => {
		try {
			await auth.api.signOut({
				headers: request.headers
			});
		} catch (err) {
			console.warn('[Logout Error]', err instanceof Error ? err.message : err);
		}

		clearAdminHintCookie(cookies);
		redirect(303, resolve('/login'));
	},

	togglePublished: async ({ request, url }) => {
		const formData = await request.formData();
		const id = formData.get('id')?.toString();

		if (!id) {
			return fail(400, { error: 'Missing project id' });
		}

		const updated = await toggleProjectPublished(id);
		if (!updated) {
			return fail(404, { error: 'Project not found' });
		}

		await revalidateProjectRoutes(url.origin, [updated.slug]);
		return { success: true };
	},

	deleteProject: async ({ request, url }) => {
		const formData = await request.formData();
		const id = formData.get('id')?.toString();

		if (!id) {
			return fail(400, { error: 'Missing project id' });
		}

		const existing = await getProjectById(id);
		const success = await deleteProject(id);
		if (!success) {
			return fail(404, { error: 'Failed to delete project or project not found' });
		}

		await revalidateProjectRoutes(url.origin, existing ? [existing.slug] : []);
		return { success: true };
	}
};
