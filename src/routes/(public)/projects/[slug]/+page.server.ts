import { error } from '@sveltejs/kit';
import { dev } from '$app/env';
import { DEV_NO_STORE_HEADERS, getPublicIsrConfig } from '#lib/server/cache';
import { renderMarkdown } from '#lib/utils/markdown';
import { getAllProjects } from '#lib/server/projects';
import type { PageServerLoad } from './$types';

export const config = getPublicIsrConfig();

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	if (dev) {
		setHeaders(DEV_NO_STORE_HEADERS);
	}

	const all = await getAllProjects();
	const index = all.findIndex((p) => p.slug === params.slug);
	if (index === -1) error(404, 'Project not found');

	const project = all[index];
	return {
		project,
		index,
		total: all.length,
		html: renderMarkdown(project.description),
		prev: all[index - 1]
			? { slug: all[index - 1].slug, title: all[index - 1].title }
			: null,
		next: all[index + 1]
			? { slug: all[index + 1].slug, title: all[index + 1].title }
			: null
	};
};
