<script lang="ts">
	import { onMount } from 'svelte';

	const THRESHOLD = 480;
	const RADIUS = 25;
	const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

	let visible = $state(false);
	let progress = $state(0);

	let dashOffset = $derived(CIRCUMFERENCE * (1 - progress));

	onMount(() => {
		let raf = 0;

		const update = () => {
			raf = 0;
			const scrollY = window.scrollY;
			const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
			visible = scrollY > THRESHOLD;
			progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
		};

		const schedule = () => {
			if (!raf) raf = window.requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });

		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (raf) window.cancelAnimationFrame(raf);
		};
	});

	function scrollToTop() {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
	}
</script>

<button
	type="button"
	onclick={scrollToTop}
	aria-label="Back to top"
	aria-hidden={!visible}
	tabindex={visible ? 0 : -1}
	class="group fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full bg-surface/95 text-fg shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:text-accent focus-visible:text-accent md:right-8 md:bottom-8 md:size-14 {visible
		? 'translate-y-0 opacity-100'
		: 'pointer-events-none translate-y-3 opacity-0'}"
>
	<svg
		viewBox="0 0 56 56"
		class="pointer-events-none absolute inset-0 size-full -rotate-90"
		aria-hidden="true"
	>
		<circle cx="28" cy="28" r={RADIUS} fill="none" stroke="var(--color-line)" stroke-width="2" />
		<circle
			cx="28"
			cy="28"
			r={RADIUS}
			fill="none"
			stroke="var(--color-accent)"
			stroke-width="2"
			stroke-linecap="round"
			stroke-dasharray={CIRCUMFERENCE}
			stroke-dashoffset={dashOffset}
		/>
	</svg>

	<svg
		viewBox="0 0 20 20"
		fill="none"
		stroke="currentColor"
		stroke-width="1.6"
		stroke-linecap="square"
		class="relative size-5 transition-transform duration-300 group-hover:-translate-y-0.5"
		aria-hidden="true"
	>
		<path d="M10 15.5V4.5M5 9.5L10 4.5L15 9.5" />
	</svg>
</button>
