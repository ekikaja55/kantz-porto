import { fail } from '@sveltejs/kit';
import {
	getAdminProjects,
	getProjectById,
	toggleProjectPublished,
	deleteProject,
	reorderProject,
	saveProjectOrder,
	revalidateProjectRoutes
} from '#lib/server/projects';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async () => {
	const projects = await getAdminProjects();
	return {
		projects
	};
};

export const actions: Actions = {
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
	},

	reorder: async ({ request, url }) => {
		const formData = await request.formData();
		const id = formData.get('id')?.toString();
		const direction = formData.get('direction')?.toString();

		if (!id || (direction !== 'up' && direction !== 'down')) {
			return fail(400, { error: 'Invalid reorder parameters' });
		}

		const success = await reorderProject(id, direction);
		if (!success) {
			return fail(500, { error: 'Failed to reorder project' });
		}

		await revalidateProjectRoutes(url.origin);
		return { success: true };
	},

	saveOrder: async ({ request, url }) => {
		const formData = await request.formData();
		const raw = formData.get('orderedIds')?.toString();

		if (!raw) {
			return fail(400, { error: 'Missing ordered project list' });
		}

		let orderedIds: unknown;
		try {
			orderedIds = JSON.parse(raw);
		} catch {
			return fail(400, { error: 'Invalid ordered project payload' });
		}

		if (
			!Array.isArray(orderedIds) ||
			orderedIds.length === 0 ||
			!orderedIds.every((id): id is string => typeof id === 'string' && id.trim().length > 0)
		) {
			return fail(400, { error: 'Ordered project IDs must be a non-empty string array' });
		}

		const success = await saveProjectOrder(orderedIds);
		if (!success) {
			return fail(409, {
				error: 'Failed to save order. The project list may have changed; please refresh and retry.'
			});
		}

		await revalidateProjectRoutes(url.origin);
		return { success: true };
	}
};
