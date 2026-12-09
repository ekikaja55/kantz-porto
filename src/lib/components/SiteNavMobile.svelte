<script lang="ts">
	import { resolve } from '$app/paths';
	import { PROFILE } from '#lib/constants/profile';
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
	let open = $state(false);

	let activeLabel = $derived(links.find((l) => l.id === active)?.label ?? 'Menu');

	function toggleSheet() {
		open = !open;
	}

	function closeSheet() {
		open = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) {
			closeSheet();
		}
	}

	$effect(() => {
		if (hidden && open) {
			open = false;
		}
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header
	aria-hidden={hidden}
	class={[
		'fixed inset-x-0 top-0 z-50 transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] md:hidden',
		hidden ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
	]}
>
	<!-- Full-width scroll progress rail flush at top -->
	<div class="h-1 w-full bg-line" aria-hidden="true">
		<div
			class="h-full origin-left bg-accent transition-transform duration-75 ease-out"
			style:transform="scaleX({progress})"
		></div>
	</div>

	<!-- Wider, taller inverted top pull-tab handle with accent palette -->
	<div class="flex justify-center pt-[env(safe-area-inset-top)]">
		<button
			type="button"
			onclick={toggleSheet}
			tabindex={hidden ? -1 : 0}
			aria-expanded={open}
			aria-controls="mobile-top-sheet"
			aria-label={open ? 'Close navigation drawer' : 'Open navigation drawer'}
			class="group flex w-[min(78vw,19.5rem)] flex-col items-center gap-2 rounded-b-2xl border-x border-b border-accent/60 bg-surface/95 px-6 py-3 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-colors hover:border-accent"
		>
			<span class="flex w-full items-center justify-between gap-3 font-mono text-xs uppercase tracking-[0.14em]">
				<span class="flex items-center gap-2 text-accent">
					<span class="size-2 rounded-full bg-accent"></span>
					<span class="font-semibold">{activeLabel}</span>
				</span>
				<span class="flex items-center gap-1.5 text-fg tabular-nums">
					<span>{pct}%</span>
					<svg
						viewBox="0 0 12 12"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="square"
						class="size-3 text-accent transition-transform duration-300 {open ? 'rotate-180' : ''}"
						aria-hidden="true"
					>
						<path d="M2.5 4.5L6 8L9.5 4.5" />
					</svg>
				</span>
			</span>
			<span
				class="h-1 w-14 rounded-full bg-accent/80 transition-colors group-hover:bg-accent"
				aria-hidden="true"
			></span>
		</button>
	</div>
</header>

{#if open}
	<!-- Backdrop -->
	<button
		type="button"
		aria-label="Close navigation backdrop"
		onclick={closeSheet}
		class="fixed inset-0 z-50 bg-canvas/80 backdrop-blur-xs md:hidden"
	></button>

	<!-- Top Pull-Down Sheet (inverted bottom sheet) -->
	<div
		id="mobile-top-sheet"
		role="dialog"
		aria-modal="true"
		aria-label="Mobile navigation"
		class="fixed inset-x-0 top-0 z-[55] rounded-b-2xl border-b border-line bg-canvas px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 shadow-2xl md:hidden"
	>
		<div class="flex items-center justify-between border-b border-line pb-4">
			<a
				href="{home}#about"
				onclick={closeSheet}
				class="font-display text-2xl leading-none tracking-tight text-fg"
			>
				{PROFILE.alias}<span class="text-accent">.</span>
			</a>
			<div class="flex items-center gap-3">
				{#if time}
					<span class="eyebrow !text-[0.7rem] tabular-nums">SBY {time}</span>
				{/if}
				<button
					type="button"
					onclick={closeSheet}
					class="eyebrow border border-line px-3 py-1 !text-[0.7rem] !text-fg transition-colors hover:border-accent"
				>
					Close
				</button>
			</div>
		</div>

		<nav class="mt-2 flex flex-col" aria-label="Mobile primary">
			{#each links as link (link.id)}
				<a
					href="{home}#{link.id}"
					onclick={closeSheet}
					class={[
						'flex items-baseline justify-between border-b border-line/80 px-2 py-3.5 transition-colors',
						active === link.id ? link.activeClass : 'text-fg hover:bg-surface'
					]}
				>
					<span class="font-display text-3xl leading-none">{link.label}</span>
					<span
						class={[
							'font-mono text-xs tracking-widest',
							active === link.id ? 'opacity-90' : 'text-accent'
						]}
					>
						{link.num}
					</span>
				</a>
			{/each}
			{#if isAuthenticated}
				<a
					href={adminUrl}
					onclick={closeSheet}
					class="flex items-baseline justify-between border-b border-line/80 px-2 py-3.5 text-fg transition-colors hover:bg-surface"
				>
					<span class="font-display text-3xl leading-none text-accent">Dashboard</span>
					<span class="font-mono text-xs tracking-widest text-accent">CMS</span>
				</a>
			{/if}
		</nav>

		<div class="mt-4 grid grid-cols-2 gap-2.5">
			<a
				href={PROFILE.cv.en}
				download
				rel="external"
				class="eyebrow border border-line py-2.5 text-center !text-[0.72rem] !text-fg transition-colors hover:border-accent"
			>
				Download CV (EN) ↓
			</a>
			<a
				href={PROFILE.cv.id}
				download
				rel="external"
				class="eyebrow border border-line py-2.5 text-center !text-[0.72rem] transition-colors hover:border-accent hover:text-fg"
			>
				CV Indonesia ↓
			</a>
		</div>

		<div class="mt-4 flex justify-center">
			<button
				type="button"
				onclick={closeSheet}
				aria-label="Fold navigation drawer"
				class="px-8 py-1.5"
			>
				<span class="block h-1 w-12 rounded-full bg-muted/60"></span>
			</button>
		</div>
	</div>
{/if}
