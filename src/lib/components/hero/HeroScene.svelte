<script lang="ts">
	import { Canvas } from '@threlte/core';
	import HeroComposition from './HeroComposition.svelte';

	let { running, onready }: { running: boolean; onready?: () => void } = $props();

	const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
</script>

<Canvas {dpr} renderMode="on-demand">
	<HeroComposition {running} {onready} />
</Canvas>
