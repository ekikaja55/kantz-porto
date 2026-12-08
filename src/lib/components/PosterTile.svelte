<script lang="ts">
	let {
		index = 0,
		label = '',
		class: className = ''
	}: { index?: number; label?: string; class?: string } = $props();

	interface Palette {
		bg: string;
		glow: string;
		ink: string;
		accent: string;
		line: string;
	}

	const PALETTES: readonly Palette[] = [
		{
			bg: '#151011',
			glow: '#4b262f',
			ink: '#eed3ba',
			accent: '#d63a2f',
			line: '#2a8577'
		},
		{
			bg: '#101514',
			glow: '#2a8577',
			ink: '#eed3ba',
			accent: '#d63a2f',
			line: '#eed3ba'
		},
		{
			bg: '#191112',
			glow: '#d63a2f',
			ink: '#eed3ba',
			accent: '#2a8577',
			line: '#eed3ba'
		},
		{
			bg: '#141210',
			glow: '#4b262f',
			ink: '#2a8577',
			accent: '#eed3ba',
			line: '#d63a2f'
		}
	];

	function createRng(seedText: string): () => number {
		let h = 2166136261 >>> 0;
		for (let i = 0; i < seedText.length; i++) {
			h ^= seedText.charCodeAt(i);
			h = Math.imul(h, 16777619);
		}
		let s = h >>> 0 || 1;
		return () => {
			s = (s + 0x6d2b79f5) | 0;
			let t = Math.imul(s ^ (s >>> 15), 1 | s);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	function sampleCubic(
		p0: [number, number],
		p1: [number, number],
		p2: [number, number],
		p3: [number, number],
		t: number
	): [number, number] {
		const mt = 1 - t;
		const mt2 = mt * mt;
		const t2 = t * t;
		return [
			mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
			mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1]
		];
	}

	function buildCalligraphicStroke(
		p0: [number, number],
		p1: [number, number],
		p2: [number, number],
		p3: [number, number],
		maxWidth: number,
		phase: number,
		steps = 36
	): string {
		const left: string[] = [];
		const right: string[] = [];
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			const [x, y] = sampleCubic(p0, p1, p2, p3, t);
			const [xp, yp] = sampleCubic(p0, p1, p2, p3, Math.max(0, t - 0.01));
			const [xn, yn] = sampleCubic(p0, p1, p2, p3, Math.min(1, t + 0.01));
			const tx = xn - xp;
			const ty = yn - yp;
			const len = Math.hypot(tx, ty) || 1;
			const nx = -ty / len;
			const ny = tx / len;
			const w =
				maxWidth *
				0.5 *
				Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.78) *
				(0.75 + 0.25 * Math.sin(t * Math.PI * 2 + phase));
			left.push(`${(x + nx * w).toFixed(1)} ${(y + ny * w).toFixed(1)}`);
			right.push(`${(x - nx * w).toFixed(1)} ${(y - ny * w).toFixed(1)}`);
		}
		right.reverse();
		return `M${left[0]} L${left.slice(1).join(' L')} L${right.join(' L')} Z`;
	}

	let artwork = $derived.by(() => {
		const palette = PALETTES[index % PALETTES.length];
		const rand = createRng(`${label || 'act'}-${index}`);

		const spotX = 32 + rand() * 44;
		const spotY = 24 + rand() * 38;

		// Primary calligraphic ribbon
		const p0: [number, number] = [-10 + rand() * 35, 22 + rand() * 55];
		const p1: [number, number] = [55 + rand() * 65, 10 + rand() * 60];
		const p2: [number, number] = [40 + rand() * 85, 115 + rand() * 65];
		const p3: [number, number] = [135 + rand() * 55, 155 + rand() * 50];

		const primaryStroke = buildCalligraphicStroke(p0, p1, p2, p3, 18 + rand() * 8, rand() * 6.28);

		// Secondary sweeping accent ribbon crossing the stage
		const q0: [number, number] = [165 + rand() * 25, 24 + rand() * 50];
		const q1: [number, number] = [80 + rand() * 55, 50 + rand() * 45];
		const q2: [number, number] = [25 + rand() * 75, 120 + rand() * 55];
		const q3: [number, number] = [10 + rand() * 55, 185 + rand() * 30];

		const accentStroke = buildCalligraphicStroke(q0, q1, q2, q3, 10 + rand() * 5, rand() * 6.28);

		// Layered topographic contour filaments echoing the calligraphic curves
		const contours: { d: string; opacity: number }[] = [];
		const baseShift = (rand() - 0.5) * 18;
		for (let i = 0; i < 6; i++) {
			const offset = (i - 2.5) * 12 + baseShift;
			const c0x = -12;
			const c0y = 48 + offset * 1.15;
			const c1x = 58 + (i % 2 === 0 ? 12 : -8);
			const c1y = 14 + offset * 0.9;
			const c2x = 122 + (i % 2 === 0 ? -10 : 14);
			const c2y = 175 + offset * 0.85;
			const c3x = 192;
			const c3y = 128 + offset * 1.05;
			contours.push({
				d: `M${c0x.toFixed(1)} ${c0y.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${c3x.toFixed(1)} ${c3y.toFixed(1)}`,
				opacity: 0.16 + (i % 3) * 0.12
			});
		}

		const actNumber = String(index + 1).padStart(2, '0');
		const shortLabel = label.length > 22 ? label.slice(0, 21) + '...' : label;
		const gradId = `poster-glow-${index}-${label.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || 'tile'}`;

		return {
			palette,
			spotX,
			spotY,
			primaryStroke,
			accentStroke,
			contours,
			actNumber,
			shortLabel,
			gradId
		};
	});
</script>

<svg
	viewBox="0 0 180 240"
	class="block h-auto w-full {className}"
	role="img"
	aria-label={label ? `Poster for ${label}` : 'Poster'}
>
	<defs>
		<radialGradient id={artwork.gradId} cx="{artwork.spotX}%" cy="{artwork.spotY}%" r="72%">
			<stop offset="0%" stop-color={artwork.palette.glow} stop-opacity="0.72" />
			<stop offset="55%" stop-color={artwork.palette.glow} stop-opacity="0.16" />
			<stop offset="100%" stop-color={artwork.palette.bg} stop-opacity="0" />
		</radialGradient>
	</defs>

	<rect width="180" height="240" fill={artwork.palette.bg} />
	<rect width="180" height="240" fill="url(#{artwork.gradId})" />

	<!-- Sculpted organic contour filaments -->
	{#each artwork.contours as c, ci (ci)}
		<path
			d={c.d}
			fill="none"
			stroke={artwork.palette.line}
			stroke-opacity={c.opacity}
			stroke-width="0.9"
		/>
	{/each}

	<!-- Tapered calligraphic ink & accent sweeps -->
	<path d={artwork.primaryStroke} fill={artwork.palette.ink} fill-opacity="0.88" />
	<path d={artwork.accentStroke} fill={artwork.palette.accent} fill-opacity="0.92" />

	<!-- Subtle architectural poster frame -->
	<rect
		x="8"
		y="8"
		width="164"
		height="224"
		fill="none"
		stroke={artwork.palette.ink}
		stroke-opacity="0.18"
		stroke-width="0.75"
	/>

	<text
		x="16"
		y="28"
		font-size="9"
		letter-spacing="1.6"
		font-family="var(--font-mono)"
		fill={artwork.palette.ink}
		fill-opacity="0.72"
	>
		{artwork.actNumber}
	</text>

	{#if artwork.shortLabel}
		<text
			x="16"
			y="220"
			font-size="8.5"
			letter-spacing="0.8"
			font-family="var(--font-mono)"
			fill={artwork.palette.ink}
			fill-opacity="0.9"
		>
			{artwork.shortLabel.toUpperCase()}
		</text>
	{/if}
</svg>
