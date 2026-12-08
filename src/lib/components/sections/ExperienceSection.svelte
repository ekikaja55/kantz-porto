<script lang="ts">
	import { reveal } from '#lib/actions/reveal';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import type { Experience } from '#lib/server/db/schema';

	let { experiences }: { experiences: Experience[] } = $props();
</script>

<section id="experience" class="section relative scroll-mt-14 overflow-x-clip">
	<!-- Subtle left-side velvet whisper balancing Projects' right-side wash -->
	<div
		class="pointer-events-none absolute inset-0"
		style="background: radial-gradient(ellipse 48% 40% at 14% 28%, rgba(75, 38, 47, 0.14) 0%, transparent 72%);"
		aria-hidden="true"
	></div>
	<div class="wrap relative z-10">
		<SectionHeader
			index="03"
			title="Experience"
			description="Engineering roles, teaching, and product delivery."
		/>

		{#if experiences.length === 0}
			<p class="eyebrow">No experience recorded yet.</p>
		{:else}
			<ol>
				{#each experiences as exp, i (exp.id)}
					<li
						class="reveal grid gap-3 border-t border-line/70 py-10 transition-colors hover:bg-surface/30 last:border-b md:grid-cols-4 md:px-3 md:-mx-3 md:py-14"
						use:reveal={{ delay: Math.min(i, 4) * 65 }}
					>
						<p class="eyebrow tabular-nums">{exp.period}</p>
						<div class="md:col-span-3">
							<h3 class="display-md">{exp.role}</h3>
							<p class="eyebrow mt-3 text-accent">{exp.company}</p>
							<p class="body mt-6 max-w-[60ch] text-muted">{exp.description}</p>
							{#if exp.highlights?.length}
								<ul class="body mt-6 max-w-[60ch] space-y-3">
									{#each exp.highlights as item (item)}
										<li class="flex gap-3">
											<span class="text-accent">→</span>
											<span>{item}</span>
										</li>
									{/each}
								</ul>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		{/if}
	</div>
</section>
