<script lang="ts">
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import BackToTop from '#lib/components/BackToTop.svelte';
	import Cursor from '#lib/components/Cursor.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteNav from '#lib/components/SiteNav.svelte';
	import { publicNav } from '#lib/stores/public-nav.svelte';

	let { children } = $props();

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	afterNavigate(() => {
		publicNav.sidebarOpen = false;
		if (page.url.pathname !== '/') {
			publicNav.navHidden = false;
		}
	});
</script>

<div id="top" class="public-shell relative">
	<SiteNav />
	<Cursor />
	<BackToTop />

	<div
		class={[
			'relative z-10 transition-[transform,padding] duration-500 ease-[var(--ease-out-expo)]',
			publicNav.navHidden ? 'md:pl-0' : 'md:pl-[4.5rem]',
			publicNav.sidebarOpen ? 'md:translate-x-[248px]' : ''
		]}
	>
		<main>
			{@render children()}
		</main>

		<SiteFooter />
	</div>

	{#if publicNav.sidebarOpen}
		<button
			type="button"
			aria-label="Collapse navigation"
			onclick={() => (publicNav.sidebarOpen = false)}
			class="fixed inset-0 left-[320px] z-40 hidden bg-canvas/35 backdrop-blur-[1px] md:block"
		></button>
	{/if}
</div>
