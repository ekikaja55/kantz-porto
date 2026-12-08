<script lang="ts">
	import { reveal } from '#lib/actions/reveal';

	let {
		index,
		title,
		description = ''
	}: { index: string; title: string; description?: string } = $props();
</script>

<div
	class="reveal-line mb-16 grid grid-cols-1 gap-6 pt-6 md:mb-24 md:grid-cols-4 md:gap-12"
	use:reveal={{ variant: 'line' }}
>
	<p class="reveal eyebrow" use:reveal={{ delay: 50 }}>
		<span class="text-accent">{index}</span> / {title}
	</p>
	<div class="md:col-span-3">
		<h2 class="reveal-mask display-lg" use:reveal={{ variant: 'mask', delay: 80 }}>{title}</h2>
		{#if description}
			<p class="reveal body-lg mt-6 text-muted" use:reveal={{ delay: 150 }}>{description}</p>
		{/if}
	</div>
</div>
