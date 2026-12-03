<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { PROFILE } from '#lib/constants/profile';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let canonicalUrl = $derived(`${page.url.origin}${page.url.pathname}`);

	const navLinks = [
		{ hash: '#about', label: 'About' },
		{ hash: '#projects', label: 'Projects' },
		{ hash: '#skills', label: 'Skills' },
		{ hash: '#experience', label: 'Experience' },
		{ hash: '#contact', label: 'Contact' }
	] as const;
</script>

<svelte:head>
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="{PROFILE.alias} Portfolio" />
</svelte:head>

<div class="min-h-screen flex flex-col">
	<header
		class="sticky top-0 z-30 border-b border-neutral-200/80 bg-neutral-50/85 backdrop-blur-md dark:border-neutral-800/80 dark:bg-neutral-950/85"
	>
		<div class="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
			<a
				href={resolve('/(public)')}
				class="font-display text-sm font-bold tracking-tight text-neutral-900 dark:text-white"
			>
				{PROFILE.alias}
			</a>

			<nav aria-label="Primary" class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
				{#each navLinks as item (item.hash)}
					<a
						href="{resolve('/(public)')}{item.hash}"
						class="text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
					>
						{item.label}
					</a>
				{/each}
			</nav>

			<ThemeToggle />
		</div>
	</header>

	<main class="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
		{@render children()}
	</main>

	<footer class="border-t border-neutral-200/80 dark:border-neutral-800/80">
		<div
			class="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-neutral-500 sm:px-6 dark:text-neutral-400"
		>
			<span>{PROFILE.name} ({PROFILE.alias})</span>
			<a
				href="{resolve('/(public)')}#about"
				class="hover:text-neutral-900 dark:hover:text-neutral-200"
			>
				Back to top
			</a>
		</div>
	</footer>
</div>
