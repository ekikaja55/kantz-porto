<script lang="ts">
	import { reveal } from '#lib/actions/reveal';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import type { Skill } from '#lib/server/db/schema';

	let { skills }: { skills: Skill[] } = $props();

	const CATEGORY_ORDER = ['languages', 'frameworks', 'databases', 'systems'] as const;

	const STANCES = [
		{
			num: '01',
			title: 'Performance as Default',
			body: 'Ship minimal client JavaScript, push work to the server and edge cache, and earn every kilobyte.'
		},
		{
			num: '02',
			title: 'Strict Contracts End-to-End',
			body: 'From PostgreSQL schema to UI state, types catch failure modes before users ever encounter them.'
		},
		{
			num: '03',
			title: 'Built to Be Read and Changed',
			body: 'Clear boundaries, predictable state, and zero clever abstractions that outlive their usefulness.'
		}
	] as const;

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
						<ul class="flex flex-wrap gap-x-5 gap-y-1 md:col-span-3">
							{#each group.items as skill, i (skill.id)}
								<li class="display-sm">
									{skill.name}{#if i < group.items.length - 1}<span class="ml-5 text-line"
											>/</span
										>{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		{/if}

		<!-- Engineering Stance -->
		<div class="mt-24 md:mt-36">
			<div
				class="reveal-line grid gap-6 pt-8 md:grid-cols-4 md:gap-12"
				use:reveal={{ variant: 'line' }}
			>
				<p class="reveal eyebrow" use:reveal={{ delay: 50 }}>
					<span class="text-accent">02.1</span> / Engineering Stance
				</p>
				<div class="md:col-span-3">
					<h3 class="reveal-mask display-md" use:reveal={{ variant: 'mask', delay: 80 }}>
						How systems earn their keep
					</h3>
				</div>
			</div>

			<ol class="mt-14 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-12">
				{#each STANCES as stance, i (stance.num)}
					<li
						class="reveal border-t border-line/70 pt-6"
						use:reveal={{ delay: i * 75 }}
					>
						<span class="font-mono text-xs tracking-widest text-accent">{stance.num}</span>
						<h4 class="display-sm mt-4 text-fg">{stance.title}</h4>
						<p class="body mt-4 text-muted">{stance.body}</p>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>
