<script lang="ts">
	import Icon from '@iconify/svelte';
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import type { Project } from '#lib/server/db/schema';

	interface Props {
		project: Project;
		index: number;
		originalPosition: number;
		total: number;
		disabled?: boolean;
		onMove: (from: number, to: number) => void;
	}

	let {
		project,
		index,
		originalPosition,
		total,
		disabled = false,
		onMove
	}: Props = $props();

	const sortable = createSortable({
		get id() {
			return project.id;
		},
		get index() {
			return index;
		},
		get disabled() {
			return disabled;
		}
	});

	let currentPosition = $derived(index + 1);
	let hasMoved = $derived(currentPosition !== originalPosition);
</script>

<li
	{@attach sortable.attach}
	class={[
		'flex items-center gap-3 rounded-xl border bg-white px-3 py-3 transition-shadow dark:bg-neutral-900',
		sortable.isDragging
			? 'relative z-20 border-neutral-900 shadow-lg ring-2 ring-neutral-900/15 dark:border-white dark:ring-white/20'
			: hasMoved
				? 'border-amber-300/90 bg-amber-50/30 dark:border-amber-700/60 dark:bg-amber-950/15'
				: 'border-neutral-200/90 dark:border-neutral-800/90'
	]}
>
	<!-- Dedicated touch-safe drag handle -->
	<button
		type="button"
		{@attach sortable.attachHandle}
		{disabled}
		aria-label={`Drag to reorder ${project.title}`}
		title="Drag to reorder"
		class="flex size-9 shrink-0 touch-none items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-500 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 cursor-grab active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white"
	>
		<svg
			viewBox="0 0 16 16"
			fill="currentColor"
			class="size-4"
			aria-hidden="true"
		>
			<circle cx="5.5" cy="3.5" r="1.2" />
			<circle cx="10.5" cy="3.5" r="1.2" />
			<circle cx="5.5" cy="8" r="1.2" />
			<circle cx="10.5" cy="8" r="1.2" />
			<circle cx="5.5" cy="12.5" r="1.2" />
			<circle cx="10.5" cy="12.5" r="1.2" />
		</svg>
	</button>

	<!-- Position Badge -->
	<div class="flex w-12 shrink-0 flex-col items-center">
		<span
			class={[
				'font-mono text-xs font-bold tabular-nums',
				hasMoved
					? 'text-amber-700 dark:text-amber-400'
					: 'text-neutral-700 dark:text-neutral-300'
			]}
		>
			#{currentPosition}
		</span>
		{#if hasMoved}
			<span class="font-mono text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
				was #{originalPosition}
			</span>
		{/if}
	</div>

	<!-- Project Info -->
	<div class="min-w-0 flex-1">
		<div class="flex flex-wrap items-center gap-2">
			<span class="truncate text-xs font-semibold text-neutral-900 sm:text-sm dark:text-white">
				{project.title}
			</span>
			<span
				class="hidden rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] uppercase text-neutral-600 sm:inline-block dark:bg-neutral-800 dark:text-neutral-300"
			>
				{project.category}
			</span>
			<span
				class={[
					'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium',
					project.isPublished
						? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
						: 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'
				]}
			>
				<span
					class={[
						'size-1.5 rounded-full',
						project.isPublished ? 'bg-emerald-500' : 'bg-neutral-400'
					]}
				></span>
				<span>{project.isPublished ? 'Published' : 'Draft'}</span>
			</span>
		</div>
		<p class="truncate font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
			/{project.slug}
		</p>
	</div>

	<!-- Accessible Keyboard / Tap Step Fallback -->
	<div class="flex shrink-0 items-center gap-1">
		<button
			type="button"
			disabled={disabled || index === 0}
			onclick={() => onMove(index, index - 1)}
			aria-label={`Move ${project.title} up`}
			title="Move up"
			class="flex size-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
		>
			<Icon icon="solar:alt-arrow-up-linear" class="size-3.5" />
		</button>
		<button
			type="button"
			disabled={disabled || index === total - 1}
			onclick={() => onMove(index, index + 1)}
			aria-label={`Move ${project.title} down`}
			title="Move down"
			class="flex size-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
		>
			<Icon icon="solar:alt-arrow-down-linear" class="size-3.5" />
		</button>
	</div>
</li>
