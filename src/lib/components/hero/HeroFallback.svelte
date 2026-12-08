<script lang="ts">
	import { buildTaperedRibbonSvgPath, RIBBONS } from './hero-ribbons-data';

	const mobilePaths = RIBBONS.map((r) => ({
		id: r.id,
		color: r.color,
		opacity: r.opacity,
		d: buildTaperedRibbonSvgPath(r, 50, 50, 8.6)
	}));

	const desktopPaths = RIBBONS.map((r) => ({
		id: r.id,
		color: r.color,
		opacity: r.opacity,
		d: buildTaperedRibbonSvgPath(r, 104, 48.5, 9.2)
	}));
</script>

<!-- Velvet curtain CSS gradient fallback (mirrors the GLSL stage lighting) -->
<div
	class="absolute inset-0 md:hidden"
	style="background: radial-gradient(ellipse 92% 58% at 50% 26%, rgba(75, 38, 47, 0.62) 0%, rgba(214, 58, 47, 0.18) 38%, transparent 74%), radial-gradient(ellipse 64% 40% at 24% 16%, rgba(42, 133, 119, 0.14) 0%, transparent 70%), #0c0a09;"
	aria-hidden="true"
></div>

<div
	class="absolute inset-0 hidden md:block"
	style="background: radial-gradient(ellipse 62% 72% at 70% 48%, rgba(75, 38, 47, 0.62) 0%, rgba(214, 58, 47, 0.2) 38%, transparent 74%), radial-gradient(ellipse 46% 48% at 40% 22%, rgba(42, 133, 119, 0.14) 0%, transparent 68%), #0c0a09;"
	aria-hidden="true"
></div>

<!-- Mobile calligraphic ribbons SVG fallback -->
<svg
	viewBox="0 0 100 180"
	preserveAspectRatio="xMidYMin slice"
	class="absolute inset-0 h-full w-full md:hidden"
	aria-hidden="true"
>
	{#each mobilePaths as p (p.id)}
		<path d={p.d} fill={p.color} fill-opacity={p.opacity} />
	{/each}
</svg>

<!-- Desktop calligraphic ribbons SVG fallback -->
<svg
	viewBox="0 0 160 100"
	preserveAspectRatio="xMidYMid slice"
	class="absolute inset-0 hidden h-full w-full md:block"
	aria-hidden="true"
>
	{#each desktopPaths as p (p.id)}
		<path d={p.d} fill={p.color} fill-opacity={p.opacity} />
	{/each}
</svg>
