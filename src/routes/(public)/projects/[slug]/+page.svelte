<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { reveal } from '#lib/actions/reveal';
	import PosterTile from '#lib/components/PosterTile.svelte';
	import { PROFILE } from '#lib/constants/profile';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let project = $derived(data.project);
	let images = $derived(project.images ?? []);
	let heroImage = $derived(images[0] ?? null);
	let galleryImages = $derived(images.slice(1));
	let ogImage = $derived(project.images?.[0] ?? `${page.url.origin}/og-default.png`);

	const pad = (n: number) => String(n).padStart(2, '0');
	const home = resolve('/(public)');
	let live = $derived(project.status.toLowerCase() === 'live');

	let activeImageIndex = $state<number | null>(null);
	let previewDialog = $state<HTMLDialogElement | null>(null);
	let activeImageSrc = $derived(
		activeImageIndex !== null ? (images[activeImageIndex] ?? null) : null
	);

	function openPreview(index: number) {
		activeImageIndex = index;
	}

	function closePreview() {
		activeImageIndex = null;
	}

	function stepPreview(delta: number) {
		if (activeImageIndex === null || images.length <= 1) return;
		activeImageIndex = (activeImageIndex + delta + images.length) % images.length;
	}

	function handleDialogClick(e: MouseEvent) {
		if (e.target === previewDialog) {
			closePreview();
		}
	}

	function handleDialogKeydown(e: KeyboardEvent) {
		if (activeImageIndex === null) return;
		if (e.key === 'ArrowRight') {
			e.preventDefault();
			stepPreview(1);
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			stepPreview(-1);
		}
	}

	$effect(() => {
		if (!previewDialog) return;
		if (activeImageIndex !== null && !previewDialog.open) {
			previewDialog.showModal();
		} else if (activeImageIndex === null && previewDialog.open) {
			previewDialog.close();
		}
	});

	afterNavigate(() => {
		activeImageIndex = null;
	});
</script>

<svelte:head>
	<title>{project.title} | {PROFILE.name}</title>
	<meta name="description" content={project.tagline} />

	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="{PROFILE.alias}." />
	<meta property="og:url" content={page.url.href} />
	<meta property="og:title" content="{project.title} — {PROFILE.alias}." />
	<meta property="og:description" content={project.tagline} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:secure_url" content={ogImage} />
	<meta property="og:image:alt" content="{project.title} — Case study by {PROFILE.alias}" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="{project.title} — {PROFILE.alias}." />
	<meta name="twitter:description" content={project.tagline} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<article class="relative">
	<!-- ACT I: Theatrical Opening Stage -->
	<header class="relative overflow-hidden">
		<!-- Subtle stage spotlight wash -->
		<div
			class="pointer-events-none absolute inset-0"
			style="background: radial-gradient(ellipse 64% 58% at 76% 42%, rgba(75, 38, 47, 0.32) 0%, rgba(214, 58, 47, 0.08) 42%, transparent 76%);"
			aria-hidden="true"
		></div>
		<!-- Seamless obsidian melt into Screening Room -->
		<div
			class="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-canvas via-canvas/55 to-transparent"
			aria-hidden="true"
		></div>

		<div
			class="wrap relative z-10 flex min-h-[72dvh] flex-col justify-between pb-14 pt-24 md:min-h-[85dvh] md:pb-20 md:pt-16"
		>
			<div class="flex flex-wrap items-center justify-between gap-4 border-b border-line/80 pb-5">
				<a
					href="{home}#projects"
					class="group eyebrow inline-flex items-center gap-2.5 !text-fg transition-colors hover:!text-accent"
				>
					<svg
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="square"
						class="size-3.5 transition-transform duration-300 group-hover:-translate-x-1"
						aria-hidden="true"
					>
						<path d="M12.5 8H3.5M7.5 4L3.5 8L7.5 12" />
					</svg>
					<span>All work</span>
				</a>

				<div class="eyebrow flex items-center gap-4 tabular-nums">
					<span>
						ACT <span class="text-accent">{pad(data.index + 1)}</span> / {pad(data.total)}
					</span>
					<span class="hidden text-line sm:inline">|</span>
					<span class="hidden sm:inline">{project.category}</span>
				</div>
			</div>

			<div class="my-auto grid grid-cols-1 items-end gap-12 py-12 md:grid-cols-12 md:gap-14 md:py-16">
				<div class="min-w-0 md:col-span-8">
					<h1
						class="reveal-mask break-words font-display leading-[0.9] tracking-[-0.035em] text-balance text-fg text-[clamp(2.5rem,10vw,8.5rem)]"
						use:reveal={{ variant: 'mask' }}
					>
						{project.title}
					</h1>
					<p class="body-lg mt-7 max-w-[46ch] text-fg/80">{project.tagline}</p>

					<div class="mt-10 flex flex-wrap items-center gap-3.5 sm:gap-4">
						{#if project.liveUrl}
							<a
								href={project.liveUrl}
								target="_blank"
								rel="external noopener noreferrer"
								class="group eyebrow inline-flex items-center gap-2.5 border border-accent bg-accent px-6 py-3.5 !text-canvas transition-colors hover:bg-transparent hover:!text-fg"
							>
								<span>Live Site</span>
								<svg
									viewBox="0 0 16 16"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="square"
									class="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
									aria-hidden="true"
								>
									<path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" />
								</svg>
							</a>
						{/if}
						{#if project.githubUrl}
							<a
								href={project.githubUrl}
								target="_blank"
								rel="external noopener noreferrer"
								class="group eyebrow inline-flex items-center gap-2.5 border border-fg/40 px-6 py-3.5 !text-fg transition-colors hover:border-accent hover:!text-accent"
							>
								<span>Source Code</span>
								<svg
									viewBox="0 0 16 16"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="square"
									class="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
									aria-hidden="true"
								>
									<path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" />
								</svg>
							</a>
						{/if}
						<span class="eyebrow inline-flex items-center gap-2 px-2 !text-fg/80">
							<span class="size-2 rounded-full {live ? 'bg-teal' : 'bg-accent'}"></span>
							<span>{project.status}</span>
						</span>
					</div>
				</div>

				<div class="hidden md:col-span-4 md:block">
					<div
						class="border border-line/70 bg-surface/60 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
						style="view-transition-name: project-poster"
					>
						<PosterTile index={data.index} label={project.title} />
					</div>
				</div>
			</div>

			{#if project.technologies?.length}
				<div class="min-w-0 border-t border-line/80 pt-5">
					<p class="eyebrow break-words normal-case tracking-wide !text-fg/75">
						{project.technologies.join(' · ')}
					</p>
				</div>
			{/if}
		</div>
	</header>

	<!-- ACT II: Screening Room Gallery -->
	{#if heroImage}
		<section class="py-16 md:py-28" aria-label="Project gallery">
			<div class="wrap">
				<div class="reveal mb-8 flex items-baseline justify-between gap-4" use:reveal>
					<h2 class="display-md">Screening Room</h2>
					<span class="eyebrow tabular-nums">{pad(images.length)} frames</span>
				</div>

				<!-- Hero full-width screening frame -->
				<button
					type="button"
					onclick={() => openPreview(0)}
					aria-label="Preview {project.title} screenshot 1"
					class="reveal group relative block w-full cursor-zoom-in overflow-hidden border border-line/70 bg-surface/60 p-2 text-left shadow-[0_18px_48px_rgba(0,0,0,0.45)] transition-colors hover:border-accent focus-visible:border-accent sm:p-3"
					use:reveal
				>
					<div class="overflow-hidden border border-line/70 bg-canvas">
						<img
							src={heroImage}
							alt="{project.title} screenshot 1"
							loading="eager"
							fetchpriority="high"
							class="h-auto w-full transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.015]"
						/>
					</div>
					<div class="mt-2.5 flex items-center justify-between px-1">
						<span class="eyebrow !text-[0.72rem] tabular-nums">
							FRAME <span class="text-accent">01</span>
						</span>
						<span class="eyebrow !text-[0.72rem] transition-colors group-hover:!text-fg">
							Expand preview
						</span>
					</div>
				</button>

				{#if galleryImages.length > 0}
					<div class="mt-6 grid gap-6 md:mt-10 md:grid-cols-2 md:gap-8">
						{#each galleryImages as src, idx (src)}
							{@const frameNumber = idx + 2}
							<button
								type="button"
								onclick={() => openPreview(idx + 1)}
								aria-label="Preview {project.title} screenshot {frameNumber}"
								class="reveal group relative block w-full cursor-zoom-in overflow-hidden border border-line/70 bg-surface/60 p-2 text-left shadow-[0_18px_48px_rgba(0,0,0,0.4)] transition-colors hover:border-accent focus-visible:border-accent sm:p-3 {idx ===
									galleryImages.length - 1 && galleryImages.length % 2 === 1
									? 'md:col-span-2'
									: ''}"
								use:reveal={{ delay: Math.min(idx, 4) * 65 }}
							>
								<div class="overflow-hidden border border-line/70 bg-canvas">
									<img
										{src}
										alt="{project.title} screenshot {frameNumber}"
										loading="lazy"
										class="h-auto w-full transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.02]"
									/>
								</div>
								<div class="mt-2.5 flex items-center justify-between px-1">
									<span class="eyebrow !text-[0.72rem] tabular-nums">
										FRAME <span class="text-accent">{pad(frameNumber)}</span>
									</span>
									<span class="eyebrow !text-[0.72rem] transition-colors group-hover:!text-fg">
										Expand
									</span>
								</div>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		</section>
	{/if}

	<!-- ACT III: Program Notes (Sticky Specification Rail + Case Study) -->
	<section class="py-20 md:py-32" aria-label="Project details and case study">
		<div class="wrap grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-16">
			<aside class="min-w-0 md:col-span-4">
				<dl class="space-y-8 border-t border-line pt-6 md:sticky md:top-14">
					<div>
						<dt class="eyebrow">Status</dt>
						<dd class="mt-2.5 flex items-center gap-2.5 text-lg text-fg">
							<span class="size-2 rounded-full {live ? 'bg-teal' : 'bg-accent'}"></span>
							<span>{project.status}</span>
						</dd>
					</div>

					<div class="border-t border-line/70 pt-6">
						<dt class="eyebrow">Category</dt>
						<dd class="mt-2.5 text-lg text-fg">{project.category}</dd>
					</div>

					<div class="border-t border-line/70 pt-6">
						<dt class="eyebrow">Stack</dt>
						<dd class="mt-2.5 break-words text-base leading-relaxed text-fg/85">
							{project.technologies?.join(', ') || '-'}
						</dd>
					</div>

					<div class="border-t border-line/70 pt-6">
						<dt class="eyebrow">Links</dt>
						<dd class="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-base">
							{#if project.liveUrl}
								<a
									href={project.liveUrl}
									target="_blank"
									rel="external noopener noreferrer"
									class="link-line text-fg transition-colors hover:text-accent"
								>
									Live Site
								</a>
							{/if}
							{#if project.githubUrl}
								<a
									href={project.githubUrl}
									target="_blank"
									rel="external noopener noreferrer"
									class="link-line text-fg transition-colors hover:text-accent"
								>
									Source Code
								</a>
							{/if}
							{#if !project.liveUrl && !project.githubUrl}
								<span class="text-muted">-</span>
							{/if}
						</dd>
					</div>
				</dl>
			</aside>

			<div class="min-w-0 md:col-span-8">
				{#if data.html}
					<div class="min-w-0 border-t border-line pt-6">
						<h2 class="reveal-mask display-md mb-10" use:reveal={{ variant: 'mask' }}>
							Program Notes
						</h2>
						<div class="md-content min-w-0 max-w-full">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html data.html}
						</div>
					</div>
				{:else}
					<div class="min-w-0 border-t border-line pt-6">
						<h2 class="display-md">Overview</h2>
						<p class="body-lg mt-6 max-w-[58ch] text-muted">{project.tagline}</p>
					</div>
				{/if}
			</div>
		</div>
	</section>

	<!-- CURTAIN CALL: Next / Previous Act Navigation -->
	<nav
		class="border-t border-line/70"
		aria-label="Project navigation"
	>
		<div class="wrap grid grid-cols-1 md:grid-cols-2">
			{#if data.prev}
				<a
					href={resolve('/(public)/projects/[slug]', { slug: data.prev.slug })}
					class="group relative flex min-w-0 flex-col justify-between overflow-hidden border-b border-line/70 py-12 transition-colors hover:bg-plum/20 md:border-b-0 md:border-r md:py-16 md:pr-10"
				>
					<span class="eyebrow inline-flex items-center gap-2">
						<svg
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="square"
							class="size-3.5 transition-transform duration-300 group-hover:-translate-x-1"
							aria-hidden="true"
						>
							<path d="M12.5 8H3.5M7.5 4L3.5 8L7.5 12" />
						</svg>
						<span>Previous Act</span>
					</span>
					<span
						class="display-md mt-4 block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 group-hover:text-accent"
					>
						{data.prev.title}
					</span>
				</a>
			{:else}
				<div class="hidden border-line md:block md:border-r"></div>
			{/if}

			{#if data.next}
				<a
					href={resolve('/(public)/projects/[slug]', { slug: data.next.slug })}
					class="group relative flex min-w-0 flex-col items-start justify-between overflow-hidden py-12 transition-colors hover:bg-plum/20 md:items-end md:py-16 md:pl-10 md:text-right"
				>
					<span class="eyebrow inline-flex items-center gap-2">
						<span>Next Act</span>
						<svg
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="square"
							class="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
							aria-hidden="true"
						>
							<path d="M3.5 8H12.5M8.5 4L12.5 8L8.5 12" />
						</svg>
					</span>
					<span
						class="display-md mt-4 block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-x-2 group-hover:text-accent"
					>
						{data.next.title}
					</span>
				</a>
			{/if}
		</div>
	</nav>
</article>

<dialog
	bind:this={previewDialog}
	onclose={closePreview}
	onclick={handleDialogClick}
	onkeydown={handleDialogKeydown}
	aria-label="{project.title} image preview"
	class="m-auto w-[min(94vw,76rem)] max-h-[92dvh] overflow-hidden border border-line bg-canvas p-0 text-fg shadow-2xl backdrop:bg-canvas/90 backdrop:backdrop-blur-xs"
>
	{#if activeImageSrc && activeImageIndex !== null}
		<div class="flex max-h-[92dvh] flex-col">
			<div class="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
				<p class="eyebrow truncate">
					FRAME <span class="text-accent">{pad(activeImageIndex + 1)}</span> / {pad(images.length)} · {project.title}
				</p>
				<button
					type="button"
					onclick={closePreview}
					aria-label="Close image preview"
					class="eyebrow shrink-0 border border-line px-3 py-1 !text-fg transition-colors hover:border-accent hover:text-accent"
				>
					Close
				</button>
			</div>

			<div class="flex min-h-0 flex-1 items-center justify-center bg-surface p-3 sm:p-6">
				<img
					src={activeImageSrc}
					alt="{project.title} screenshot {activeImageIndex + 1}"
					class="max-h-[76dvh] w-auto max-w-full border border-line object-contain"
				/>
			</div>

			{#if images.length > 1}
				<div class="flex items-center justify-between border-t border-line px-4 py-3 sm:px-6">
					<button
						type="button"
						onclick={() => stepPreview(-1)}
						class="eyebrow border border-line px-3 py-1.5 !text-fg transition-colors hover:border-accent hover:text-accent"
					>
						Prev
					</button>
					<span class="eyebrow hidden sm:inline">Use arrow keys or Esc</span>
					<button
						type="button"
						onclick={() => stepPreview(1)}
						class="eyebrow border border-line px-3 py-1.5 !text-fg transition-colors hover:border-accent hover:text-accent"
					>
						Next
					</button>
				</div>
			{/if}
		</div>
	{/if}
</dialog>

<style>
	.md-content {
		min-width: 0;
		max-width: 100%;
		overflow-wrap: break-word;
		font-size: clamp(1rem, 1.25vw, 1.25rem);
		line-height: 1.8;
		color: color-mix(in srgb, var(--color-fg) 86%, transparent);
	}
	.md-content :global(> * + *) {
		margin-top: 1.5rem;
	}
	.md-content :global(> :first-child) {
		margin-top: 0;
	}
	.md-content :global(p),
	.md-content :global(ul),
	.md-content :global(ol),
	.md-content :global(blockquote),
	.md-content :global(h3),
	.md-content :global(h4),
	.md-content :global(h5) {
		max-width: 65ch;
	}
	.md-content :global(h3) {
		font-family: var(--font-display);
		font-size: clamp(1.9rem, 3vw, 2.65rem);
		line-height: 1.08;
		margin-top: 3.25rem;
		color: var(--color-fg);
	}
	.md-content :global(h4) {
		font-family: var(--font-display);
		font-size: clamp(1.45rem, 2.2vw, 2rem);
		line-height: 1.15;
		margin-top: 2.5rem;
		color: var(--color-fg);
	}
	.md-content :global(h5) {
		font-family: var(--font-sans);
		font-size: clamp(1.0625rem, 1.35vw, 1.25rem);
		font-weight: 600;
		letter-spacing: -0.01em;
		line-height: 1.35;
		margin-top: 2rem;
		color: var(--color-fg);
	}
	.md-content :global(hr) {
		border: 0;
		border-top: 1px solid var(--color-line);
		margin-block: 3rem;
	}
	.md-content :global(ul),
	.md-content :global(ol) {
		padding-left: 1.5rem;
	}
	.md-content :global(ul) {
		list-style: disc;
	}
	.md-content :global(ol) {
		list-style: decimal;
	}
	.md-content :global(li::marker) {
		color: var(--color-accent);
	}
	.md-content :global(li + li) {
		margin-top: 0.75rem;
	}
	.md-content :global(strong) {
		color: var(--color-fg);
		font-weight: 600;
	}
	.md-content :global(em) {
		font-style: italic;
		color: var(--color-fg);
	}
	.md-content :global(code) {
		font-family: var(--font-mono);
		font-size: 0.875em;
		padding: 0.1rem 0.35rem;
		background: var(--color-surface);
		border: 1px solid var(--color-line);
		overflow-wrap: anywhere;
		word-break: break-word;
	}
	.md-content :global(pre) {
		max-width: 100%;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		padding: 1rem 1.125rem;
		background: var(--color-surface);
		border: 1px solid var(--color-line);
		font-size: 0.875rem;
		line-height: 1.65;
	}
	.md-content :global(pre code) {
		display: block;
		padding: 0;
		border: 0;
		background: transparent;
		overflow-wrap: normal;
		word-break: normal;
	}
	.md-content :global(div:has(> table)) {
		max-width: 100%;
		overflow-x: auto;
		margin-block: 2rem;
		border: 1px solid var(--color-line);
		background: var(--color-surface);
		-webkit-overflow-scrolling: touch;
	}
	.md-content :global(table) {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9375rem;
		line-height: 1.65;
		text-align: left;
	}
	.md-content :global(thead) {
		border-bottom: 1px solid var(--color-line);
		background: color-mix(in srgb, var(--color-canvas) 45%, transparent);
	}
	.md-content :global(th) {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--color-muted);
		padding: 0.875rem 1.125rem;
		white-space: nowrap;
	}
	.md-content :global(td) {
		padding: 0.875rem 1.125rem;
		border-bottom: 1px solid color-mix(in srgb, var(--color-line) 70%, transparent);
		vertical-align: top;
		overflow-wrap: break-word;
	}
	@media (max-width: 639px) {
		.md-content :global(table) {
			min-width: 34rem;
			font-size: 0.875rem;
			line-height: 1.55;
		}
		.md-content :global(th),
		.md-content :global(td) {
			padding: 0.7rem 0.875rem;
		}
	}
	.md-content :global(tbody tr:last-child td) {
		border-bottom: 0;
	}
	.md-content :global(blockquote) {
		border-left: 2px solid var(--color-accent);
		padding-left: 1.15rem;
		color: var(--color-muted);
	}
	.md-content :global(a) {
		color: var(--color-accent);
		text-decoration: underline;
		text-underline-offset: 4px;
		overflow-wrap: anywhere;
	}
</style>
