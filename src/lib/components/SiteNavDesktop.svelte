<script lang="ts">
	import { resolve } from '$app/paths';
	import { PROFILE } from '#lib/constants/profile';
	import { publicNav } from '#lib/stores/public-nav.svelte';
	import type { NavLinkItem } from './SiteNav.svelte';

	let {
		links,
		active,
		progress,
		pct,
		time,
		isAuthenticated = false,
		hidden = false
	}: {
		links: readonly NavLinkItem[];
		active: string;
		progress: number;
		pct: string;
		time: string;
		isAuthenticated?: boolean;
		hidden?: boolean;
	} = $props();

	const home = resolve('/(public)');
	const adminUrl = resolve('/admin');

	function toggleSidebar() {
		publicNav.sidebarOpen = !publicNav.sidebarOpen;
	}

	function closeSidebar() {
		publicNav.sidebarOpen = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && publicNav.sidebarOpen) {
			closeSidebar();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<aside
	aria-label="Desktop navigation"
	aria-hidden={hidden}
	class={[
		'fixed inset-y-0 left-0 z-50 hidden flex-col border-r border-line bg-canvas/95 backdrop-blur-sm transition-[width,transform,opacity] duration-500 ease-[var(--ease-out-expo)] md:flex',
		publicNav.sidebarOpen ? 'w-[320px]' : 'w-[4.5rem]',
		hidden ? '-translate-x-full opacity-0 pointer-events-none' : 'translate-x-0 opacity-100'
	]}
>
	<!-- Prominent vertical scroll progress rail flush on the right edge -->
	<div class="pointer-events-none absolute inset-y-0 right-0 w-1 bg-line" aria-hidden="true">
		<div
			class="h-full w-full origin-top bg-accent transition-transform duration-75 ease-out"
			style:transform="scaleY({progress})"
		></div>
		<span
			class="absolute -left-[3px] size-2.5 rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]"
			style:top="calc({progress * 100}% - 5px)"
		></span>
	</div>

	{#if publicNav.sidebarOpen}
		<!-- Expanded Editorial Sidebar -->
		<div class="flex h-full flex-col justify-between px-7 py-7 pr-9">
			<div>
				<div class="flex items-center justify-between border-b border-line pb-5">
					<a
						href="{home}#about"
						onclick={closeSidebar}
						class="font-display text-3xl leading-none tracking-tight text-fg transition-colors hover:text-accent"
					>
						{PROFILE.alias}<span class="text-accent">.</span>
					</a>
					<button
						type="button"
						onclick={closeSidebar}
						aria-label="Collapse navigation"
						aria-expanded="true"
						class="eyebrow border border-line px-3 py-1.5 !text-xs !text-fg transition-colors hover:border-accent hover:text-accent"
					>
						Close
					</button>
				</div>

				<p class="eyebrow mt-6 !text-[0.7rem]">Index</p>
				<nav class="mt-4 flex flex-col border-t border-line" aria-label="Primary">
					{#each links as link (link.id)}
						<a
							href="{home}#{link.id}"
							onclick={closeSidebar}
							class={[
								'group flex items-baseline justify-between border-b border-line px-3 py-4 transition-colors',
								active === link.id ? link.activeClass : 'text-fg hover:bg-surface'
							]}
						>
							<span class="font-display text-3xl leading-none tracking-tight">
								{link.label}
							</span>
							<span
								class={[
									'font-mono text-xs tracking-widest',
									active === link.id ? 'opacity-90' : 'text-muted group-hover:text-accent'
								]}
							>
								{link.num}
							</span>
						</a>
					{/each}
					{#if isAuthenticated}
						<a
							href={adminUrl}
							onclick={closeSidebar}
							class="group flex items-baseline justify-between border-b border-line px-3 py-4 text-fg transition-colors hover:bg-surface"
						>
							<span class="font-display text-3xl leading-none tracking-tight text-accent">
								Dashboard
							</span>
							<span class="font-mono text-xs tracking-widest text-accent">
								CMS
							</span>
						</a>
					{/if}
				</nav>
			</div>

			<div class="space-y-5 border-t border-line pt-5">
				<div>
					<div class="eyebrow flex items-center justify-between !text-xs">
						<span>Scroll progress</span>
						<span class="tabular-nums text-fg">{pct}%</span>
					</div>
					<div class="mt-2.5 h-1.5 w-full bg-line">
						<div
							class="h-full origin-left bg-accent transition-transform duration-75"
							style:transform="scaleX({progress})"
						></div>
					</div>
				</div>

				<div class="eyebrow flex items-center justify-between !text-xs">
					<span>Surabaya, ID</span>
					{#if time}
						<span class="tabular-nums text-fg">SBY {time}</span>
					{/if}
				</div>

				<div class="grid grid-cols-2 gap-2.5">
					<a
						href={PROFILE.cv.en}
						download
						rel="external"
						class="eyebrow border border-line py-2.5 text-center !text-xs !text-fg transition-colors hover:border-accent hover:bg-accent hover:!text-canvas"
					>
						CV (EN)
					</a>
					<a
						href={PROFILE.cv.id}
						download
						rel="external"
						class="eyebrow border border-line py-2.5 text-center !text-xs transition-colors hover:border-accent hover:text-fg"
					>
						CV (ID)
					</a>
				</div>
			</div>
		</div>
	{:else}
		<!-- Upscaled Collapsed Rail (72px wide, 48px targets, 1-click section jump) -->
		<div class="flex h-full flex-col items-center justify-between py-4 pr-1">
			<div class="flex w-full flex-col items-center gap-2.5">
				<a
					href="{home}#about"
					tabindex={hidden ? -1 : 0}
					class="grid size-12 place-items-center bg-accent font-display text-2xl leading-none !text-canvas transition-opacity hover:opacity-90"
					aria-label="Home"
				>
					K.
				</a>

				<button
					type="button"
					onclick={toggleSidebar}
					tabindex={hidden ? -1 : 0}
					aria-label="Expand navigation"
					aria-expanded="false"
					title="Expand navigation"
					class="grid size-12 place-items-center border border-line text-fg transition-colors hover:border-accent hover:text-accent"
				>
					<svg
						viewBox="0 0 20 20"
						fill="none"
						stroke="currentColor"
						stroke-width="1.6"
						class="size-5"
						aria-hidden="true"
					>
						<path d="M3 5.5h14M3 10h9.5M3 14.5h14" />
					</svg>
				</button>
			</div>

			<nav class="flex w-full flex-col items-center gap-2" aria-label="Primary">
				{#each links as link (link.id)}
					<a
						href="{home}#{link.id}"
						tabindex={hidden ? -1 : 0}
						title={link.label}
						aria-label="{link.num} {link.label}"
						class={[
							'grid size-12 place-items-center font-mono text-[0.8rem] tracking-wider transition-colors',
							active === link.id
								? link.activeClass
								: 'text-muted hover:bg-surface hover:text-fg'
						]}
					>
						{link.num}
					</a>
				{/each}
			</nav>

			<div class="flex w-full flex-col items-center gap-3">
				<span class="font-mono text-xs font-medium tabular-nums tracking-wider text-fg">
					{pct}%
				</span>
				{#if isAuthenticated}
					<a
						href={adminUrl}
						tabindex={hidden ? -1 : 0}
						title="Admin Dashboard"
						aria-label="Admin Dashboard"
						class="grid size-12 place-items-center border border-accent/70 text-accent transition-colors hover:border-accent hover:bg-accent hover:!text-canvas"
					>
						<svg
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							class="size-4.5"
							aria-hidden="true"
						>
							<rect x="3" y="3" width="5.5" height="5.5" />
							<rect x="11.5" y="3" width="5.5" height="5.5" />
							<rect x="3" y="11.5" width="5.5" height="5.5" />
							<rect x="11.5" y="11.5" width="5.5" height="5.5" />
						</svg>
					</a>
				{/if}
				<a
					href={PROFILE.cv.en}
					download
					rel="external"
					tabindex={hidden ? -1 : 0}
					title="Download CV (EN)"
					class="grid size-12 place-items-center border border-line font-mono text-xs uppercase tracking-wider text-fg transition-colors hover:border-accent hover:bg-accent hover:!text-canvas"
				>
					CV
				</a>
			</div>
		</div>
	{/if}
</aside>
