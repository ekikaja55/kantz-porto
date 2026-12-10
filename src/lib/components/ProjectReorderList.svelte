<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import Icon from '@iconify/svelte';
	import { DragDropProvider } from '@dnd-kit/svelte';
	import { arrayMove, move } from '@dnd-kit/helpers';
	import { toast } from '#lib/stores/toast.svelte';
	import ProjectReorderItem from './ProjectReorderItem.svelte';
	import type { Project } from '#lib/server/db/schema';

	interface Props {
		projects: Project[];
		onCancel: () => void;
		onSaved: () => void;
	}

	let { projects, onCancel, onSaved }: Props = $props();

	const initialList = untrack(() => [...projects]);
	const initialPositions = new Map(initialList.map((p, idx) => [p.id, idx + 1]));

	let draftProjects = $state<Project[]>([...initialList]);
	let snapshotBeforeDrag: Project[] | null = null;
	let isSaving = $state(false);

	let orderedIdsJson = $derived(JSON.stringify(draftProjects.map((p) => p.id)));

	let hasChanges = $derived(
		draftProjects.length === initialList.length &&
			draftProjects.some((project, idx) => project.id !== initialList[idx]?.id)
	);

	function handleMoveStep(from: number, to: number) {
		if (to < 0 || to >= draftProjects.length || from === to) return;
		draftProjects = arrayMove(draftProjects, from, to);
	}

	function handleReset() {
		draftProjects = [...initialList];
	}
</script>

<div class="space-y-4">
	<!-- Reorder Mode Control Bar -->
	<div
		class="sticky top-16 z-30 flex flex-col gap-3 rounded-xl border border-amber-300/80 bg-amber-50/95 p-3.5 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between md:top-4 dark:border-amber-700/60 dark:bg-amber-950/90"
	>
		<div class="flex items-start gap-2.5">
			<Icon
				icon="solar:sort-vertical-bold-duotone"
				class="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400"
			/>
			<div>
				<p class="text-xs font-semibold text-amber-950 dark:text-amber-100">
					Reorder Mode ({draftProjects.length} projects)
				</p>
				<p class="text-[11px] text-amber-800/90 dark:text-amber-300/80">
					Drag the left grip handle or use the arrow buttons. Order is updated only when you click Save Order.
				</p>
			</div>
		</div>

		<div class="flex flex-wrap items-center justify-end gap-2">
			{#if hasChanges}
				<button
					type="button"
					disabled={isSaving}
					onclick={handleReset}
					class="rounded-lg border border-amber-300 bg-white/80 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-white disabled:opacity-50 dark:border-amber-700 dark:bg-neutral-900/80 dark:text-amber-200 dark:hover:bg-neutral-900"
				>
					Reset
				</button>
			{/if}

			<button
				type="button"
				disabled={isSaving}
				onclick={onCancel}
				class="rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
			>
				Cancel
			</button>

			<form
				method="POST"
				action="?/saveOrder"
				use:enhance={() => {
					isSaving = true;
					return async ({ result, update }) => {
						isSaving = false;
						await update();
						if (result.type === 'success') {
							toast.success('Project order saved.');
							onSaved();
						} else if (result.type === 'failure') {
							const msg =
								typeof result.data?.error === 'string'
									? result.data.error
									: 'Failed to save project order.';
							toast.error(msg);
						} else {
							toast.error('Unexpected error while saving project order.');
						}
					};
				}}
			>
				<input type="hidden" name="orderedIds" value={orderedIdsJson} />
				<button
					type="submit"
					disabled={isSaving || !hasChanges}
					class="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
				>
					{#if isSaving}
						<Icon icon="solar:refresh-bold-duotone" class="size-3.5 animate-spin" />
						<span>Saving...</span>
					{:else}
						<Icon icon="solar:check-circle-bold-duotone" class="size-3.5" />
						<span>Save Order</span>
					{/if}
				</button>
			</form>
		</div>
	</div>

	<!-- Sortable Compact List (all projects, no pagination) -->
	<DragDropProvider
		onDragStart={() => {
			snapshotBeforeDrag = [...draftProjects];
		}}
		onDragOver={(event) => {
			draftProjects = move(draftProjects, event);
		}}
		onDragEnd={(event) => {
			if (event.canceled && snapshotBeforeDrag) {
				draftProjects = snapshotBeforeDrag;
			}
			snapshotBeforeDrag = null;
		}}
	>
		<ol class="space-y-2" aria-label="Reorderable projects list">
			{#each draftProjects as project, index (project.id)}
				<ProjectReorderItem
					{project}
					{index}
					originalPosition={initialPositions.get(project.id) ?? index + 1}
					total={draftProjects.length}
					disabled={isSaving}
					onMove={handleMoveStep}
				/>
			{/each}
		</ol>
	</DragDropProvider>
</div>
