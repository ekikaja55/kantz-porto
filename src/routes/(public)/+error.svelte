<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { PROFILE } from '#lib/constants/profile';

	let status = $derived(page.status);
	let message = $derived(
		status === 404
			? page.error?.message || 'The requested page could not be found.'
			: page.error?.message || 'An unexpected error occurred.'
	);
</script>

<svelte:head>
	<title>{status} | {PROFILE.alias} Portfolio</title>
	<meta name="description" content="Error {status} on {PROFILE.alias} Portfolio." />
</svelte:head>

<section class="mx-auto max-w-lg py-16 space-y-4">
	<p class="font-mono text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
		Error {status}
	</p>
	<h1 class="font-display text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
		{status === 404 ? 'Page not found' : 'Something went wrong'}
	</h1>
	<p class="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
		{message}
	</p>
	<div class="pt-2">
		<a
			href={resolve('/(public)')}
			class="inline-flex items-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800"
		>
			Return to home
		</a>
	</div>
</section>
