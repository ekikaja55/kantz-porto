<script lang="ts">
	import { onMount } from 'svelte';
	import { PROFILE } from '#lib/constants/profile';
	import { publicNav } from '#lib/stores/public-nav.svelte';

	let coverEl: HTMLElement | undefined = $state();
	let revealed = $state(false);

	onMount(() => {
		if (!coverEl) return;

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const skipped = document.documentElement.getAttribute('data-intro') === 'skip';
		let revealTimer: number | undefined;

		const triggerReveal = () => {
			if (revealTimer !== undefined) {
				window.clearTimeout(revealTimer);
				revealTimer = undefined;
			}
			revealed = true;
		};

		if (reduce || skipped) {
			revealed = true;
		} else {
			// Sync with the moment the intro iris begins parting (~1.65s)
			const delay = Math.max(0, 1650 - performance.now());
			revealTimer = window.setTimeout(triggerReveal, delay);
			window.addEventListener('kantz:intro-skip', triggerReveal, { once: true });
		}

		if (!window.location.hash && window.scrollY < window.innerHeight * 0.45) {
			publicNav.navHidden = true;
		}

		const io = new IntersectionObserver(
			([entry]) => {
				const onCover = entry.isIntersecting && entry.intersectionRatio >= 0.45;
				publicNav.navHidden = onCover;
				if (onCover) publicNav.sidebarOpen = false;
			},
			{ threshold: [0, 0.45, 0.7] }
		);
		io.observe(coverEl);

		return () => {
			io.disconnect();
			window.removeEventListener('kantz:intro-skip', triggerReveal);
			if (revealTimer !== undefined) window.clearTimeout(revealTimer);
			publicNav.navHidden = false;
			publicNav.sidebarOpen = false;
		};
	});

	function enterPortfolio() {
		publicNav.navHidden = false;
		const hero = document.getElementById('about');
		if (!hero) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		hero.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
	}
</script>

<section
	id="cover"
	bind:this={coverEl}
	class="relative flex min-h-[100dvh] flex-col overflow-hidden bg-canvas"
>
	<!-- Seamless theatrical stage spotlight glow (mirrors Intro overture) -->
	<div
		class="pointer-events-none absolute inset-0"
		style="background: radial-gradient(ellipse 68% 54% at 50% 46%, rgba(75, 38, 47, 0.34) 0%, rgba(214, 58, 47, 0.08) 38%, transparent 72%);"
		aria-hidden="true"
	></div>

	<!-- Full-stage accessible tap-anywhere trigger -->
	<button
		type="button"
		onclick={enterPortfolio}
		aria-label="Enter portfolio"
		class="group relative z-10 flex min-h-[100dvh] w-full cursor-pointer flex-col items-center justify-between px-6 py-12 text-center focus-visible:outline-none sm:py-16"
	>
		<span class="h-6" aria-hidden="true"></span>

		<span class="flex flex-col items-center">
			<span
				class="cover-word select-none font-display leading-[0.82] tracking-[-0.04em] text-fg transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.015] text-[clamp(6rem,26vw,22rem)]"
				class:is-in={revealed}
			>
				{PROFILE.alias}<span class="text-accent">.</span>
			</span>
		</span>

		<!-- Proportionally upscaled animated hairline stem & tap/scroll cue -->
		<span
			class="cover-cue flex flex-col items-center gap-3.5 rounded-sm px-5 py-2.5 transition-colors group-focus-visible:outline-2 group-focus-visible:outline-accent"
			class:is-in={revealed}
		>
			<span
				class="eyebrow !text-xs tracking-[0.24em] !text-fg/80 transition-colors duration-300 group-hover:!text-fg sm:!text-sm"
			>
				Tap anywhere
			</span>
			<span class="relative h-16 w-px overflow-hidden bg-line sm:h-20" aria-hidden="true">
				<span
					class="cover-pulse absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-accent to-fg"
				></span>
			</span>
			<svg
				viewBox="0 0 20 20"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="square"
				class="size-5 text-accent transition-transform duration-300 group-hover:translate-y-1 sm:size-6"
				aria-hidden="true"
			>
				<path d="M4.5 7.5L10 13L15.5 7.5" />
			</svg>
		</span>
	</button>
</section>

<style>
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.cover-word {
			opacity: 0;
			transform: translateY(28px);
			clip-path: inset(0 0 100% 0);
			transition:
				opacity 0.9s var(--ease-out-expo),
				transform 0.95s var(--ease-out-expo),
				clip-path 0.95s var(--ease-out-expo);
		}
		.cover-word.is-in {
			opacity: 1;
			transform: none;
			clip-path: inset(-0.15em -0.05em -0.25em -0.05em);
		}

		.cover-cue {
			opacity: 0;
			transform: translateY(16px);
			transition:
				opacity 0.75s var(--ease-out-expo) 260ms,
				transform 0.75s var(--ease-out-expo) 260ms;
		}
		.cover-cue.is-in {
			opacity: 1;
			transform: none;
		}
	}

	.cover-pulse {
		animation: cover-drop 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
	}
	@keyframes cover-drop {
		0% {
			transform: translateY(-100%);
			opacity: 0;
		}
		25% {
			opacity: 1;
		}
		85% {
			opacity: 1;
		}
		100% {
			transform: translateY(220%);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.cover-pulse {
			animation: none;
			transform: translateY(50%);
		}
	}
</style>
