<script lang="ts">
	import { onMount } from 'svelte';

	let ringEl: HTMLDivElement;
	let dotEl: HTMLDivElement;

	onMount(() => {
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!fine || reduce) return;

		let x = 0;
		let y = 0;
		let cx = 0;
		let cy = 0;
		let raf = 0;
		let initialized = false;

		const loop = () => {
			cx += (x - cx) * 0.18;
			cy += (y - cy) * 0.18;
			ringEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
			raf =
				Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1
					? window.requestAnimationFrame(loop)
					: 0;
		};

		const move = (e: PointerEvent) => {
			x = e.clientX;
			y = e.clientY;

			// Snap ring to the first observed pointer position so it never streaks from (0, 0)
			if (!initialized) {
				cx = x;
				cy = y;
				initialized = true;
				ringEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
			}

			dotEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
			ringEl.dataset.on = '1';
			dotEl.dataset.on = '1';

			const hot = (e.target as Element | null)?.closest('a, button, [data-cursor]');
			const hoverState = hot ? '1' : '0';
			ringEl.dataset.hover = hoverState;
			dotEl.dataset.hover = hoverState;

			if (!raf) raf = window.requestAnimationFrame(loop);
		};

		const down = () => {
			ringEl.dataset.down = '1';
			dotEl.dataset.down = '1';
		};

		const up = () => {
			ringEl.dataset.down = '0';
			dotEl.dataset.down = '0';
		};

		const leave = () => {
			initialized = false;
			ringEl.dataset.on = '0';
			dotEl.dataset.on = '0';
			ringEl.dataset.down = '0';
			dotEl.dataset.down = '0';
		};

		window.addEventListener('pointermove', move, { passive: true });
		window.addEventListener('pointerdown', down, { passive: true });
		window.addEventListener('pointerup', up, { passive: true });
		document.documentElement.addEventListener('pointerleave', leave);

		return () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerdown', down);
			window.removeEventListener('pointerup', up);
			document.documentElement.removeEventListener('pointerleave', leave);
			if (raf) window.cancelAnimationFrame(raf);
		};
	});
</script>

<div
	bind:this={ringEl}
	class="cursor-layer pointer-events-none fixed left-0 top-0 z-[60]"
	aria-hidden="true"
>
	<div class="ring"></div>
</div>

<div
	bind:this={dotEl}
	class="cursor-layer pointer-events-none fixed left-0 top-0 z-[61]"
	aria-hidden="true"
>
	<div class="dot"></div>
</div>

<style>
	.cursor-layer {
		opacity: 0;
		transition: opacity 0.22s ease-out;
		will-change: transform;
	}
	.cursor-layer:global([data-on='1']) {
		opacity: 1;
	}

	.ring {
		position: relative;
		width: 30px;
		height: 30px;
		margin: -15px 0 0 -15px;
		border: 1px solid color-mix(in srgb, var(--color-fg) 65%, var(--color-accent));
		border-radius: 9999px;
		transition:
			transform 0.35s var(--ease-out-expo),
			border-color 0.25s,
			background-color 0.3s;
	}
	.ring::before,
	.ring::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		background: var(--color-accent);
		opacity: 0;
		transition: opacity 0.25s var(--ease-out-expo);
	}
	.ring::before {
		width: 6px;
		height: 1px;
		margin: -0.5px 0 0 -3px;
	}
	.ring::after {
		width: 1px;
		height: 6px;
		margin: -3px 0 0 -0.5px;
	}

	.cursor-layer:global([data-hover='1']) .ring {
		transform: scale(1.85);
		border-color: var(--color-accent);
		background-color: color-mix(in srgb, var(--color-accent) 14%, transparent);
	}
	.cursor-layer:global([data-hover='1']) .ring::before,
	.cursor-layer:global([data-hover='1']) .ring::after {
		opacity: 0.7;
	}
	.cursor-layer:global([data-down='1']) .ring {
		transform: scale(0.84);
	}
	.cursor-layer:global([data-hover='1'][data-down='1']) .ring {
		transform: scale(1.52);
	}

	.dot {
		width: 4px;
		height: 4px;
		margin: -2px 0 0 -2px;
		border-radius: 9999px;
		background-color: var(--color-accent);
		transition:
			transform 0.22s var(--ease-out-expo),
			opacity 0.22s;
	}
	.cursor-layer:global([data-hover='1']) .dot {
		transform: scale(0.45);
		opacity: 0.35;
	}
	.cursor-layer:global([data-down='1']) .dot {
		transform: scale(1.5);
		opacity: 1;
	}
</style>
