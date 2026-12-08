<script lang="ts">
	import { onMount } from 'svelte';
	import HeroFallback from './HeroFallback.svelte';

	let { class: className = '' }: { class?: string } = $props();

	let host: HTMLDivElement;
	let Scene = $state.raw<typeof import('./HeroScene.svelte').default | null>(null);
	let ready = $state(false);
	let running = $state(false);
	let revealDelay = 0;
	let readyTimer: number | undefined;

	function handleSceneReady() {
		if (revealDelay <= 0) {
			ready = true;
			return;
		}
		readyTimer = window.setTimeout(() => {
			ready = true;
		}, revealDelay);
	}

	onMount(() => {
		const introActive = document.documentElement.getAttribute('data-intro') !== 'skip';
		revealDelay = introActive ? Math.max(0, 1550 - performance.now()) : 0;

		const onIntroSkip = () => {
			if (ready) return;
			if (readyTimer !== undefined) {
				window.clearTimeout(readyTimer);
				readyTimer = undefined;
			}
			revealDelay = 0;
			if (Scene) ready = true;
		};
		window.addEventListener('kantz:intro-skip', onIntroSkip, { once: true });

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
		const weak = (navigator.hardwareConcurrency ?? 8) <= 2;
		if (reduce || conn?.saveData || weak) return; // tetap pakai fallback SVG

		let inView = true;
		let tabVisible = !document.hidden;
		const update = () => (running = inView && tabVisible);

		const io = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			update();
		});
		io.observe(host);

		const onVis = () => {
			tabVisible = !document.hidden;
			update();
		};
		document.addEventListener('visibilitychange', onVis);
		update();

		// muat setelah halaman idle, bukan di jalur kritis
		const load = () =>
			import('./HeroScene.svelte')
				.then((m) => (Scene = m.default))
				.catch(() => {
					/* gagal: fallback SVG tetap tampil */
				});
		const idle = 'requestIdleCallback' in window;
		const handle = idle
			? window.requestIdleCallback(load, { timeout: 1500 })
			: window.setTimeout(load, 300);

		return () => {
			io.disconnect();
			document.removeEventListener('visibilitychange', onVis);
			window.removeEventListener('kantz:intro-skip', onIntroSkip);
			if (idle) window.cancelIdleCallback(handle);
			else window.clearTimeout(handle);
			if (readyTimer !== undefined) window.clearTimeout(readyTimer);
		};
	});
</script>

<div bind:this={host} class="pointer-events-none overflow-hidden {className}" aria-hidden="true">
	<div class="absolute inset-0 transition-opacity duration-700" class:opacity-0={ready}>
		<HeroFallback />
	</div>

	<div class="absolute inset-0 transition-opacity duration-700" class:opacity-0={!ready}>
		{#if Scene}
			<Scene {running} onready={handleSceneReady} />
		{/if}
	</div>

	<div
		class="absolute inset-0 bg-gradient-to-t from-canvas from-35% via-canvas/90 via-60% to-transparent md:bg-gradient-to-r md:from-canvas md:from-20% md:via-canvas/55 md:to-transparent"
	></div>
</div>
