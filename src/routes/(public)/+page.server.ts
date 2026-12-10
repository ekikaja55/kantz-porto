import { dev } from '$app/env';
import { DEV_NO_STORE_HEADERS, getPublicIsrConfig } from '#lib/server/cache';
import { getExperiences, getSkills } from '#lib/server/cms';
import { getAllProjects } from '#lib/server/projects';
import type { PageServerLoad } from './$types';

export const config = getPublicIsrConfig();

export const load: PageServerLoad = async ({ setHeaders }) => {
	if (dev) {
		setHeaders(DEV_NO_STORE_HEADERS);
	}

	const [projects, skills, experiences] = await Promise.all([
		getAllProjects(),
		getSkills(),
		getExperiences()
	]);

	return {
		projects,
		skills,
		experiences
	};
};
