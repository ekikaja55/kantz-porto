<script lang="ts">
	import { resolve } from '$app/paths';
	import { reveal } from '#lib/actions/reveal';
	import PosterTile from '#lib/components/PosterTile.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import type { Project } from '#lib/server/db/schema';

	let { projects }: { projects: Project[] } = $props();

	const INITIAL_COUNT = 5;
	const STEP = 5;

	let projectFilter = $state<'all' | 'featured'>('all');
	let visibleLimit = $state(INITIAL_COUNT);
	let hoveredIndex = $state(0);

	const pad = (n: number) => String(n).padStart(2, '0');

	let featuredCount = $derived(projects.filter((p) => p.tier === 1).length);
	let filteredProjects = $derived(
		projectFilter === 'featured' ? projects.filter((p) => p.tier === 1) : projects
	);
	let visibleProjects = $derived(filteredProjects.slice(0, visibleLimit));
	let remainingCount = $derived(Math.max(0, filteredProjects.length - visibleProjects.length));
	let previewProject = $derived(visibleProjects[hoveredIndex] ?? visibleProjects[0]);

	function setFilter(next: 'all' | 'featured') {
		projectFilter = next;
		visibleLimit = INITIAL_COUNT;
		hoveredIndex = 0;
	}

	function showMore() {
		visibleLimit += STEP;
	}

	function showLess() {
		visibleLimit = INITIAL_COUNT;
		if (hoveredIndex >= INITIAL_COUNT) hoveredIndex = 0;
	}
</script>

<section id="projects" class="section relative scroll-mt-14 overflow-x-clip">
	<!-- Restrained right-side velvet glow anchoring the preview stage -->
	<div
		class="pointer-events-none absolute inset-0"
		style="background: radial-gradient(ellipse 52% 44% at 86% 34%, rgba(75, 38, 47, 0.16) 0%, transparent 72%);"
		aria-hidden="true"
	></div>
	<div class="wrap relative z-10">
		<SectionHeader
			index="01"
			title="Selected Work"
			description="Systems, web applications, and architectural case studies."
		/>

		<div class="mb-6 flex gap-6">
			<button
				type="button"
				onclick={() => setFilter('all')}
				class="eyebrow transition-colors hover:text-fg"
				class:!text-fg={projectFilter === 'all'}
			>
				All ({projects.length})
			</button>
			<button
				type="button"
				onclick={() => setFilter('featured')}
				class="eyebrow transition-colors hover:text-fg"
				class:!text-fg={projectFilter === 'featured'}
			>
				Featured ({featuredCount})
			</button>
		</div>

		{#if visibleProjects.length === 0}
			<p class="eyebrow border border-dashed border-line/70 p-8 text-center">
				No projects available yet.
			</p>
		{:else}
			<div class="grid gap-10 md:grid-cols-12">
				<div class="md:col-span-8">
					<ol>
						{#each visibleProjects as project, i (project.id)}
							<li
								class="reveal scroll-mt-24 border-t border-line/70 transition-colors hover:bg-surface/35 last:border-b md:-mx-3 md:px-3"
								use:reveal={{ delay: Math.min(i % STEP, 4) * 55 }}
							>
								<a
									href={resolve('/(public)/projects/[slug]', { slug: project.slug })}
									onmouseenter={() => (hoveredIndex = i)}
									onfocus={() => (hoveredIndex = i)}
									class="group grid w-full grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-2 py-8 text-left md:grid-cols-[4rem_1fr_auto] md:gap-x-8 md:py-12"
								>
									<span class="eyebrow text-accent">{pad(i + 1)}</span>
									<span class="min-w-0">
										<span
											class="display-md block transition-transform duration-300 group-hover:translate-x-2"
										>
											{project.title}
										</span>
										<span class="mt-3 block body text-sm text-fg/80">{project.tagline}</span>
										{#if project.technologies?.length}
											<span class="eyebrow mt-4 block normal-case tracking-wide">
												{project.technologies.slice(0, 4).join(' · ')}
											</span>
										{/if}
									</span>
									<span class="eyebrow hidden text-right md:block">
										{project.category}
										<span class="mt-1 block {project.tier === 1 ? 'text-accent' : ''}">
											{project.tier === 1 ? 'Featured' : project.status}
										</span>
									</span>
								</a>
							</li>
						{/each}
					</ol>

					{#if filteredProjects.length > INITIAL_COUNT}
						<div class="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-6">
							<span class="eyebrow tabular-nums">
								Showing <span class="text-fg">{pad(visibleProjects.length)}</span> of {pad(filteredProjects.length)}
							</span>

							{#if remainingCount > 0}
								<button
									type="button"
									onclick={showMore}
									class="group eyebrow inline-flex items-center gap-2.5 border border-fg/35 px-5 py-3 !text-fg transition-colors hover:border-accent hover:!text-accent"
								>
									<span>Show more works (+{Math.min(STEP, remainingCount)})</span>
									<svg
										viewBox="0 0 16 16"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="square"
										class="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
										aria-hidden="true"
									>
										<path d="M8 3.5V12.5M4 8.5L8 12.5L12 8.5" />
									</svg>
								</button>
							{:else}
								<button
									type="button"
									onclick={showLess}
									class="group eyebrow inline-flex items-center gap-2.5 border border-line px-5 py-3 !text-muted transition-colors hover:border-accent hover:!text-fg"
								>
									<span>Show less</span>
									<svg
										viewBox="0 0 16 16"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="square"
										class="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
										aria-hidden="true"
									>
										<path d="M8 12.5V3.5M4 7.5L8 3.5L12 7.5" />
									</svg>
								</button>
							{/if}
						</div>
					{/if}
				</div>

				<!-- Poster preview (desktop) -->
				<aside class="hidden md:col-span-4 md:block">
					<div class="sticky top-24">
						{#if previewProject}
							<div
								class="border border-line/70 bg-surface/60 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
								style="view-transition-name: project-poster"
							>
								<PosterTile index={hoveredIndex} label={previewProject.title} />
							</div>
							<p class="eyebrow mt-3 tabular-nums">
								{pad(hoveredIndex + 1)} / {pad(visibleProjects.length)}
							</p>
						{/if}
					</div>
				</aside>
			</div>
		{/if}
	</div>
</section>
