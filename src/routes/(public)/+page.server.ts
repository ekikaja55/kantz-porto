import { PUBLIC_PAGE_CACHE_HEADERS } from '#lib/server/cache';
import { getExperiences, getSkills } from '#lib/server/cms';
import { getAllProjects } from '#lib/server/projects';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders(PUBLIC_PAGE_CACHE_HEADERS);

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
