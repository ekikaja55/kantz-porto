import { db } from './db';
import { projects, type Project, type NewProject } from './db/schema';
import { initialProjects } from './projects-seed';
import { eq, asc, desc, and, gt, inArray, sql } from 'drizzle-orm';
import { createLogger } from '#lib/utils/logger.ts';
import { revalidatePublicPages } from '#lib/server/cache.ts';

const log = createLogger('Projects');

export async function seedProjectsIfEmpty(): Promise<boolean> {
	try {
		const existing = await db.select({ id: projects.id }).from(projects).limit(1);
		if (existing.length === 0) {
			await db.insert(projects).values(initialProjects);
			log.info('Seeded initial projects into database');
			return true;
		}
	} catch (error) {
		log.warn('Seed Projects Error:', error);
	}
	return false;
}

export async function getAllProjects(): Promise<Project[]> {
	try {
		await seedProjectsIfEmpty();
		const result = await db
			.select()
			.from(projects)
			.where(eq(projects.isPublished, true))
			.orderBy(asc(projects.orderIndex), desc(projects.createdAt));

		if (result && result.length > 0) {
			return result;
		}
	} catch (error) {
		log.warn('Projects Query Falling back to initial seed data:', error);
	}

	return initialProjects.filter((p) => p.isPublished);
}

export async function getFeaturedProjects(): Promise<Project[]> {
	try {
		await seedProjectsIfEmpty();
		const result = await db
			.select()
			.from(projects)
			.where(and(eq(projects.isPublished, true), eq(projects.tier, 1)))
			.orderBy(asc(projects.orderIndex), desc(projects.createdAt));

		if (result && result.length > 0) {
			return result;
		}
	} catch (error) {
		log.warn('Projects Featured Query Falling back to initial seed data:', error);
	}

	return initialProjects.filter((p) => p.isPublished && p.tier === 1);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
	try {
		await seedProjectsIfEmpty();
		const result = await db
			.select()
			.from(projects)
			.where(and(eq(projects.slug, slug), eq(projects.isPublished, true)))
			.limit(1);

		if (result && result.length > 0) {
			return result[0];
		}
	} catch (error) {
		log.warn('Project Slug Query Falling back to initial seed data:', error);
	}

	const found = initialProjects.find((p) => p.slug === slug && p.isPublished);
	return found || null;
}

export async function getAdminProjects(): Promise<Project[]> {
	try {
		await seedProjectsIfEmpty();
		const result = await db
			.select()
			.from(projects)
			.orderBy(asc(projects.orderIndex), desc(projects.createdAt));

		if (result && result.length > 0) {
			return result;
		}
	} catch (error) {
		log.warn('Admin Projects Query Error:', error);
	}

	return initialProjects;
}

export async function getProjectById(id: string): Promise<Project | null> {
	try {
		const result = await db
			.select()
			.from(projects)
			.where(eq(projects.id, id))
			.limit(1);

		if (result && result.length > 0) {
			return result[0];
		}
	} catch (error) {
		log.warn('Project By ID Query Error:', error);
	}

	return initialProjects.find((p) => p.id === id) || null;
}

export async function createProject(
	data: Omit<NewProject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Project> {
	return await db.transaction(async (tx) => {
		// Single bulk SQL update shifts all existing projects down by 1 atomically
		await tx.update(projects).set({
			orderIndex: sql`${projects.orderIndex} + 1`
		});

		const [inserted] = await tx
			.insert(projects)
			.values({ ...data, orderIndex: 1 })
			.returning();

		return inserted;
	});
}

export async function updateProject(id: string, data: Partial<NewProject>): Promise<Project | null> {
	const [updated] = await db
		.update(projects)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(projects.id, id))
		.returning();
	return updated || null;
}

export async function deleteProject(id: string): Promise<boolean> {
	return await db.transaction(async (tx) => {
		const [deleted] = await tx
			.delete(projects)
			.where(eq(projects.id, id))
			.returning({ id: projects.id, orderIndex: projects.orderIndex });

		if (!deleted) return false;

		// Single bulk SQL update closes the order gap below the deleted project
		await tx
			.update(projects)
			.set({
				orderIndex: sql`${projects.orderIndex} - 1`
			})
			.where(gt(projects.orderIndex, deleted.orderIndex));

		return true;
	});
}

export async function toggleProjectPublished(id: string): Promise<Project | null> {
	const current = await getProjectById(id);
	if (!current) return null;

	const [updated] = await db
		.update(projects)
		.set({ isPublished: !current.isPublished, updatedAt: new Date() })
		.where(eq(projects.id, id))
		.returning();
	return updated || null;
}

export async function reorderProject(id: string, direction: 'up' | 'down'): Promise<boolean> {
	try {
		await seedProjectsIfEmpty();

		const all = await db
			.select()
			.from(projects)
			.orderBy(asc(projects.orderIndex), desc(projects.createdAt));

		const index = all.findIndex((p) => p.id === id);
		if (index === -1) return false;

		const targetIndex = direction === 'up' ? index - 1 : index + 1;
		if (targetIndex < 0 || targetIndex >= all.length) return true;

		const reordered = [...all];
		const [moved] = reordered.splice(index, 1);
		reordered.splice(targetIndex, 0, moved);

		const changed = reordered
			.map((p, i) => ({ id: p.id, currentOrder: p.orderIndex, nextOrder: i + 1 }))
			.filter((entry) => entry.currentOrder !== entry.nextOrder);

		if (changed.length > 0) {
			const now = new Date();
			const cases = sql.join(
				changed.map(({ id: rowId, nextOrder }) => sql`WHEN ${projects.id} = ${rowId} THEN ${nextOrder}`),
				sql` `
			);
			await db
				.update(projects)
				.set({
					orderIndex: sql`CASE ${cases} ELSE ${projects.orderIndex} END`,
					updatedAt: now
				})
				.where(
					inArray(
						projects.id,
						changed.map((c) => c.id)
					)
				);
		}

		log.info(`Reordered project ${id} ${direction} (from pos ${index + 1} to ${targetIndex + 1})`);
		return true;
	} catch (error) {
		log.warn('Reorder Project Error:', error);
		return false;
	}
}

export async function saveProjectOrder(orderedIds: readonly string[]): Promise<boolean> {
	if (orderedIds.length === 0) return false;
	const uniqueIds = new Set(orderedIds);
	if (uniqueIds.size !== orderedIds.length) return false;

	try {
		await seedProjectsIfEmpty();

		return await db.transaction(async (tx) => {
			const all = await tx
				.select({ id: projects.id, orderIndex: projects.orderIndex })
				.from(projects);

			if (all.length !== orderedIds.length) {
				log.warn(
					`Save project order rejected: expected ${all.length} ids, received ${orderedIds.length}`
				);
				return false;
			}

			const existingById = new Map(all.map((row) => [row.id, row.orderIndex]));
			const changed: { id: string; nextOrder: number }[] = [];

			for (let i = 0; i < orderedIds.length; i++) {
				const id = orderedIds[i];
				const currentOrder = existingById.get(id);
				if (currentOrder === undefined) {
					log.warn(`Save project order rejected: unknown project id ${id}`);
					return false;
				}
				const nextOrder = i + 1;
				if (currentOrder !== nextOrder) {
					changed.push({ id, nextOrder });
				}
			}

			if (changed.length > 0) {
				const now = new Date();
				const cases = sql.join(
					changed.map(({ id, nextOrder }) => sql`WHEN ${projects.id} = ${id} THEN ${nextOrder}`),
					sql` `
				);
				await tx
					.update(projects)
					.set({
						orderIndex: sql`CASE ${cases} ELSE ${projects.orderIndex} END`,
						updatedAt: now
					})
					.where(
						inArray(
							projects.id,
							changed.map((c) => c.id)
						)
					);
			}

			log.info(`Saved batch project order for ${orderedIds.length} projects`);
			return true;
		});
	} catch (error) {
		log.warn('Save Project Order Error:', error);
		return false;
	}
}

export async function getProjectSlugs(): Promise<{ slug: string; title: string }[]> {
	try {
		await seedProjectsIfEmpty();
		const result = await db
			.select({ slug: projects.slug, title: projects.title })
			.from(projects)
			.where(eq(projects.isPublished, true))
			.orderBy(asc(projects.orderIndex));

		if (result && result.length > 0) {
			return result;
		}
	} catch (error) {
		log.warn('Project slugs query falling back to initial seed data:', error);
	}

	return initialProjects
		.filter((p) => p.isPublished)
		.map((p) => ({ slug: p.slug, title: p.title }));
}

export async function revalidateProjectRoutes(
	originOverride?: string,
	extraSlugs: readonly string[] = []
): Promise<void> {
	const slugs = await getProjectSlugs();
	const paths = [
		'/',
		...slugs.map((s) => `/projects/${s.slug}`),
		...extraSlugs.filter(Boolean).map((slug) => `/projects/${slug}`)
	];
	await revalidatePublicPages(paths, originOverride);
}
