<script lang="ts">
	import { reveal } from '#lib/actions/reveal';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import type { Skill } from '#lib/server/db/schema';

	let { skills }: { skills: Skill[] } = $props();

	const CATEGORY_ORDER = ['languages', 'frameworks', 'databases', 'systems'] as const;

	let groupedSkills = $derived.by(() => {
		const groups: Record<string, Skill[]> = {};
		for (const cat of CATEGORY_ORDER) groups[cat] = [];
		for (const skill of skills) {
			const key = skill.category.toLowerCase();
			if (!groups[key]) groups[key] = [];
			groups[key].push(skill);
		}
		return Object.entries(groups)
			.filter(([, items]) => items.length > 0)
			.map(([category, items]) => ({ category, items }));
	});
</script>

<section id="skills" class="section scroll-mt-14">
	<div class="wrap">
		<SectionHeader
			index="02"
			title="Skills"
			description="Core languages, frameworks, databases, and systems tooling."
		/>

		{#if groupedSkills.length === 0}
			<p class="eyebrow">No skills recorded yet.</p>
		{:else}
			<div>
				{#each groupedSkills as group, gi (group.category)}
					<div
						class="reveal grid gap-3 border-t border-line/70 py-6 last:border-b md:grid-cols-4"
						use:reveal={{ delay: Math.min(gi, 4) * 65 }}
					>
						<h3 class="eyebrow">{group.category}</h3>
						<ul class="flex flex-wrap items-baseline gap-x-3.5 gap-y-2 md:col-span-3 md:gap-x-4">
							{#each group.items as skill, i (skill.id)}
								<li class="display-sm inline-flex items-baseline">
									<span>{skill.name}</span>{#if i < group.items.length - 1}<span
											class="ml-3.5 font-sans text-[0.82em] font-medium text-accent select-none md:ml-4"
											aria-hidden="true">/</span
										>{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>
