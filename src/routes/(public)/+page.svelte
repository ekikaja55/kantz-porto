<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Icon from '@iconify/svelte';
	import Modal from '#lib/components/Modal.svelte';
	import { PROFILE } from '#lib/constants/profile';
	import type { Project, Skill } from '#lib/server/db/schema';
	import { renderMarkdown } from '#lib/utils/markdown';
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let projectFilter = $state<'all' | 'featured'>('all');
	let selectedProject = $state<Project | null>(null);
	let isModalOpen = $state(false);
	let copiedEmail = $state(false);

	const description =
		'Rizki Arkant Pratama (Kantz) - Full-Stack Web Engineer specializing in performant web architecture, TypeScript, and PostgreSQL.';

	const CATEGORY_ORDER = ['languages', 'frameworks', 'databases', 'systems'] as const;

	let featuredCount = $derived(data.projects.filter((p) => p.tier === 1).length);

	let visibleProjects = $derived(
		projectFilter === 'featured' ? data.projects.filter((p) => p.tier === 1) : data.projects
	);

	let groupedSkills = $derived.by(() => {
		const groups: Record<string, Skill[]> = {};
		for (const cat of CATEGORY_ORDER) {
			groups[cat] = [];
		}
		for (const skill of data.skills) {
			const key = skill.category.toLowerCase();
			if (!groups[key]) groups[key] = [];
			groups[key].push(skill);
		}
		return Object.entries(groups)
			.filter(([, items]) => items.length > 0)
			.map(([category, items]) => ({ category, items }));
	});

	let selectedProjectHtml = $derived(
		selectedProject ? renderMarkdown(selectedProject.description) : ''
	);

	function openProjectModal(project: Project) {
		selectedProject = project;
		isModalOpen = true;
	}

	function handleModalClose() {
		selectedProject = null;
		isModalOpen = false;
		if (typeof window !== 'undefined' && window.location.hash.startsWith('#project-')) {
			history.replaceState(null, '', '#projects');
		}
	}

	function syncProjectFromHash() {
		if (typeof window === 'undefined') return;
		const hash = window.location.hash;
		if (!hash.startsWith('#project-')) return;
		const slug = hash.slice('#project-'.length);
		const match = data.projects.find((p) => p.slug === slug);
		if (match) {
			openProjectModal(match);
		}
	}

	onMount(() => {
		syncProjectFromHash();
	});

	afterNavigate(() => {
		syncProjectFromHash();
	});

	async function copyEmail() {
		if (typeof navigator === 'undefined' || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(PROFILE.email);
			copiedEmail = true;
			setTimeout(() => {
				copiedEmail = false;
			}, 2000);
		} catch {
			// Ignore clipboard permission errors
		}
	}

	function statusBadgeClass(status: string): string {
		const normalized = status.toLowerCase();
		if (normalized === 'live') {
			return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300';
		}
		if (normalized === 'wip' || normalized === 'in_progress' || normalized === 'in-progress') {
			return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300';
		}
		return 'border-neutral-200 bg-neutral-100 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-800 dark:text-neutral-400';
	}
</script>

<svelte:head>
	<title>{PROFILE.name} ({PROFILE.alias}) | Full-Stack Web Engineer</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="{PROFILE.name} ({PROFILE.alias})" />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="{page.url.origin}/og-default.png" />
</svelte:head>

<div class="space-y-16 sm:space-y-20">
	<!-- About / Hero -->
	<section id="about" class="scroll-mt-20 space-y-6">
		<div class="flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between">
			<div class="space-y-3 max-w-2xl">
				<p class="font-mono text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
					{PROFILE.roles[0]}
				</p>
				<h1 class="font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
					{PROFILE.name}
					<span class="font-normal text-neutral-500 dark:text-neutral-400">({PROFILE.alias})</span>
				</h1>
				<p class="text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
					{PROFILE.bio}
				</p>
				<div class="flex flex-wrap items-center gap-3 pt-2">
					<a
						href="#projects"
						class="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
					>
						<span>View Projects</span>
						<Icon icon="solar:arrow-down-bold-duotone" class="size-3.5" />
					</a>
					<a
						href="#contact"
						class="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
					>
						<span>Get in Touch</span>
					</a>
				</div>
			</div>

			{#if PROFILE.photo}
				<img
					src={PROFILE.photo}
					alt={PROFILE.name}
					width="112"
					height="112"
					class="size-24 sm:size-28 shrink-0 rounded-2xl border border-neutral-200 object-cover dark:border-neutral-800"
				/>
			{/if}
		</div>

		<dl class="grid grid-cols-1 gap-3 border-y border-neutral-200/80 py-4 text-xs sm:grid-cols-3 dark:border-neutral-800/80">
			<div>
				<dt class="font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Education</dt>
				<dd class="mt-1 text-neutral-800 dark:text-neutral-200">
					<a
						href={PROFILE.education.website}
						target="_blank"
						rel="external noopener noreferrer"
						class="hover:underline"
					>
						{PROFILE.education.institution}
					</a>
					<span class="block text-neutral-500 dark:text-neutral-400">{PROFILE.education.status}</span>
				</dd>
			</div>
			<div>
				<dt class="font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Roles</dt>
				<dd class="mt-1 text-neutral-800 dark:text-neutral-200">
					{PROFILE.roles.slice(1).join(' / ')}
				</dd>
			</div>
			<div>
				<dt class="font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Location</dt>
				<dd class="mt-1 text-neutral-800 dark:text-neutral-200">Surabaya, Indonesia</dd>
			</div>
		</dl>
	</section>

	<!-- Projects -->
	<section id="projects" class="scroll-mt-20 space-y-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h2 class="font-display text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
					Projects
				</h2>
				<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
					Selected systems, web applications, and architectural case studies.
				</p>
			</div>

			<div class="inline-flex rounded-lg border border-neutral-200 bg-white p-1 text-xs dark:border-neutral-800 dark:bg-neutral-900">
				<button
					type="button"
					onclick={() => (projectFilter = 'all')}
					class="rounded-md px-3 py-1 font-medium transition-colors {projectFilter === 'all'
						? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
						: 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'}"
				>
					All ({data.projects.length})
				</button>
				<button
					type="button"
					onclick={() => (projectFilter = 'featured')}
					class="rounded-md px-3 py-1 font-medium transition-colors {projectFilter === 'featured'
						? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
						: 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'}"
				>
					Featured ({featuredCount})
				</button>
			</div>
		</div>

		{#if visibleProjects.length === 0}
			<p class="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
				No projects available yet.
			</p>
		{:else}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				{#each visibleProjects as project (project.id)}
					<article
						id="project-{project.slug}"
						class="scroll-mt-24 flex flex-col justify-between rounded-xl border border-neutral-200/90 bg-white p-5 transition-colors hover:border-neutral-300 dark:border-neutral-800/90 dark:bg-neutral-900/70 dark:hover:border-neutral-700"
					>
						<div class="space-y-3">
							<div class="flex items-center justify-between gap-2 text-[11px] font-mono">
								<div class="flex items-center gap-2">
									{#if project.tier === 1}
										<span class="rounded bg-neutral-900 px-1.5 py-0.5 font-semibold text-white dark:bg-white dark:text-neutral-900">
											Featured
										</span>
									{/if}
									<span class="uppercase text-neutral-500 dark:text-neutral-400">
										{project.category}
									</span>
								</div>
								<span class="rounded border px-2 py-0.5 uppercase {statusBadgeClass(project.status)}">
									{project.status}
								</span>
							</div>

							<div>
								<h3 class="font-display text-base font-bold text-neutral-900 dark:text-white">
									{project.title}
								</h3>
								<p class="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
									{project.tagline}
								</p>
							</div>

							{#if project.technologies && project.technologies.length > 0}
								<div class="flex flex-wrap gap-1.5">
									{#each project.technologies.slice(0, 5) as tech (tech)}
										<span class="rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
											{tech}
										</span>
									{/each}
									{#if project.technologies.length > 5}
										<span class="px-1 py-0.5 font-mono text-[11px] text-neutral-500">
											+{project.technologies.length - 5}
										</span>
									{/if}
								</div>
							{/if}
						</div>

						<div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3 text-xs dark:border-neutral-800">
							<button
								type="button"
								onclick={() => openProjectModal(project)}
								class="inline-flex items-center gap-1 font-semibold text-neutral-900 hover:underline dark:text-white"
							>
								<span>Case study</span>
								<Icon icon="solar:arrow-right-bold-duotone" class="size-3.5" />
							</button>

							<div class="flex items-center gap-3 text-neutral-500 dark:text-neutral-400">
								{#if project.liveUrl}
									<a
										href={project.liveUrl}
										target="_blank"
										rel="external noopener noreferrer"
										class="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white"
									>
										<span>Live</span>
										<Icon icon="solar:arrow-right-up-bold-duotone" class="size-3.5" />
									</a>
								{/if}
								{#if project.githubUrl}
									<a
										href={project.githubUrl}
										target="_blank"
										rel="external noopener noreferrer"
										class="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-white"
									>
										<span>Source</span>
										<Icon icon="solar:code-bold-duotone" class="size-3.5" />
									</a>
								{/if}
							</div>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</section>

	<!-- Skills -->
	<section id="skills" class="scroll-mt-20 space-y-6">
		<div>
			<h2 class="font-display text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
				Skills
			</h2>
			<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
				Core languages, frameworks, databases, and systems tooling.
			</p>
		</div>

		{#if groupedSkills.length === 0}
			<p class="text-sm text-neutral-500 dark:text-neutral-400">No skills recorded yet.</p>
		{:else}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				{#each groupedSkills as group (group.category)}
					<div class="rounded-xl border border-neutral-200/90 bg-white p-5 dark:border-neutral-800/90 dark:bg-neutral-900/70">
						<h3 class="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
							{group.category}
						</h3>
						<div class="mt-3 flex flex-wrap gap-2">
							{#each group.items as skill (skill.id)}
								<span class="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200">
									{skill.name}
								</span>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>

	<!-- Experience -->
	<section id="experience" class="scroll-mt-20 space-y-6">
		<div>
			<h2 class="font-display text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
				Experience
			</h2>
			<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
				Engineering roles, teaching, and product delivery history.
			</p>
		</div>

		{#if data.experiences.length === 0}
			<p class="text-sm text-neutral-500 dark:text-neutral-400">No experience recorded yet.</p>
		{:else}
			<ol class="space-y-4">
				{#each data.experiences as exp (exp.id)}
					<li class="rounded-xl border border-neutral-200/90 bg-white p-5 dark:border-neutral-800/90 dark:bg-neutral-900/70">
						<div class="flex flex-wrap items-baseline justify-between gap-2">
							<h3 class="font-display text-base font-bold text-neutral-900 dark:text-white">
								{exp.role}
							</h3>
							<span class="font-mono text-xs text-neutral-500 dark:text-neutral-400">
								{exp.period}
							</span>
						</div>
						<p class="mt-0.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300">
							{exp.company}
						</p>
						<p class="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
							{exp.description}
						</p>
						{#if exp.highlights && exp.highlights.length > 0}
							<ul class="mt-3 list-disc space-y-1 pl-4 text-xs text-neutral-600 dark:text-neutral-400">
								{#each exp.highlights as item (item)}
									<li>{item}</li>
								{/each}
							</ul>
						{/if}
					</li>
				{/each}
			</ol>
		{/if}
	</section>

	<!-- Contact -->
	<section id="contact" class="scroll-mt-20 space-y-6">
		<div>
			<h2 class="font-display text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl dark:text-white">
				Contact
			</h2>
			<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
				Open for full-stack engineering and architecture inquiries.
			</p>
		</div>

		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
			<div class="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/90 bg-white p-4 dark:border-neutral-800/90 dark:bg-neutral-900/70">
				<div class="min-w-0">
					<p class="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
						Email
					</p>
					<a
						href="mailto:{PROFILE.email}"
						class="mt-0.5 block truncate text-sm font-medium text-neutral-900 hover:underline dark:text-white"
					>
						{PROFILE.email}
					</a>
				</div>
				<button
					type="button"
					onclick={copyEmail}
					class="shrink-0 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
				>
					{copiedEmail ? 'Copied' : 'Copy'}
				</button>
			</div>

			<a
				href={PROFILE.whatsapp.link}
				target="_blank"
				rel="external noopener noreferrer"
				class="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/90 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800/90 dark:bg-neutral-900/70 dark:hover:border-neutral-700"
			>
				<div>
					<p class="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
						WhatsApp
					</p>
					<p class="mt-0.5 text-sm font-medium text-neutral-900 dark:text-white">
						{PROFILE.whatsapp.display}
					</p>
				</div>
				<Icon icon="solar:arrow-right-up-bold-duotone" class="size-4 text-neutral-400" />
			</a>

			<a
				href={PROFILE.github.link}
				target="_blank"
				rel="external noopener noreferrer"
				class="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/90 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800/90 dark:bg-neutral-900/70 dark:hover:border-neutral-700"
			>
				<div>
					<p class="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
						GitHub
					</p>
					<p class="mt-0.5 text-sm font-medium text-neutral-900 dark:text-white">
						@{PROFILE.github.username}
					</p>
				</div>
				<Icon icon="solar:arrow-right-up-bold-duotone" class="size-4 text-neutral-400" />
			</a>

			<a
				href={PROFILE.instagram.link}
				target="_blank"
				rel="external noopener noreferrer"
				class="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/90 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800/90 dark:bg-neutral-900/70 dark:hover:border-neutral-700"
			>
				<div>
					<p class="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
						Instagram
					</p>
					<p class="mt-0.5 text-sm font-medium text-neutral-900 dark:text-white">
						@{PROFILE.instagram.handle}
					</p>
				</div>
				<Icon icon="solar:arrow-right-up-bold-duotone" class="size-4 text-neutral-400" />
			</a>
		</div>
	</section>
</div>

<Modal
	bind:open={isModalOpen}
	title={selectedProject?.title ?? 'Project'}
	sizeClass="max-w-2xl"
	onClose={handleModalClose}
>
	{#if selectedProject}
		<div class="space-y-4">
			<p class="text-sm text-neutral-600 dark:text-neutral-300">
				{selectedProject.tagline}
			</p>

			<div class="flex flex-wrap items-center gap-2 text-xs">
				<span class="rounded border px-2 py-0.5 font-mono uppercase {statusBadgeClass(selectedProject.status)}">
					{selectedProject.status}
				</span>
				<span class="rounded bg-neutral-100 px-2 py-0.5 font-mono uppercase text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
					{selectedProject.category}
				</span>
				{#each selectedProject.technologies as tech (tech)}
					<span class="rounded bg-neutral-100 px-2 py-0.5 font-mono text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
						{tech}
					</span>
				{/each}
			</div>

			{#if selectedProject.images && selectedProject.images.length > 0}
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{#each selectedProject.images as imgSrc, i (imgSrc)}
						<img
							src={imgSrc}
							alt="{selectedProject.title} screenshot {i + 1}"
							loading="lazy"
							class="w-full rounded-lg border border-neutral-200 object-cover dark:border-neutral-800"
						/>
					{/each}
				</div>
			{/if}

			{#if selectedProjectHtml}
				<div class="md-content space-y-3 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html selectedProjectHtml}
				</div>
			{/if}
		</div>
	{/if}

	{#snippet footer()}
		{#if selectedProject?.liveUrl}
			<a
				href={selectedProject.liveUrl}
				target="_blank"
				rel="external noopener noreferrer"
				class="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
			>
				Open Live
			</a>
		{/if}
		{#if selectedProject?.githubUrl}
			<a
				href={selectedProject.githubUrl}
				target="_blank"
				rel="external noopener noreferrer"
				class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
			>
				View Source
			</a>
		{/if}
		<button
			type="button"
			onclick={handleModalClose}
			class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
		>
			Close
		</button>
	{/snippet}
</Modal>

<style>
	.md-content :global(h3),
	.md-content :global(h4) {
		font-weight: 700;
		color: inherit;
		margin-top: 1rem;
	}
	.md-content :global(h3) {
		font-size: 1rem;
	}
	.md-content :global(h4) {
		font-size: 0.875rem;
	}
	.md-content :global(ul),
	.md-content :global(ol) {
		padding-left: 1.25rem;
	}
	.md-content :global(ul) {
		list-style-type: disc;
	}
	.md-content :global(ol) {
		list-style-type: decimal;
	}
	.md-content :global(code) {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		padding: 0.1rem 0.3rem;
		border-radius: 0.25rem;
		background-color: rgb(115 115 115 / 0.14);
	}
	.md-content :global(pre) {
		overflow-x: auto;
		padding: 0.75rem;
		border-radius: 0.5rem;
		background-color: rgb(115 115 115 / 0.12);
	}
	.md-content :global(pre code) {
		padding: 0;
		background-color: transparent;
	}
	.md-content :global(blockquote) {
		border-left: 2px solid rgb(115 115 115 / 0.4);
		padding-left: 0.75rem;
		opacity: 0.85;
	}
	.md-content :global(a) {
		text-decoration: underline;
	}
</style>
