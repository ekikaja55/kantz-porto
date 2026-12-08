<script lang="ts">
	import { reveal } from '#lib/actions/reveal';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import { PROFILE } from '#lib/constants/profile';

	let copiedEmail = $state(false);

	async function copyEmail() {
		if (typeof navigator === 'undefined' || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(PROFILE.email);
			copiedEmail = true;
			setTimeout(() => (copiedEmail = false), 2000);
		} catch {
			// ignore clipboard permission errors
		}
	}

	const SOCIALS = [
		{ label: 'WhatsApp', value: PROFILE.whatsapp.display, href: PROFILE.whatsapp.link },
		{ label: 'GitHub', value: `@${PROFILE.github.username}`, href: PROFILE.github.link },
		{ label: 'Instagram', value: `@${PROFILE.instagram.handle}`, href: PROFILE.instagram.link }
	];
</script>

<section id="contact" class="section relative scroll-mt-14 overflow-x-clip">
	<!-- Subtle ambient stage glow keeping >13:1 contrast -->
	<div
		class="pointer-events-none absolute inset-0"
		style="background: radial-gradient(ellipse 62% 50% at 20% 44%, rgba(75, 38, 47, 0.18) 0%, transparent 72%);"
		aria-hidden="true"
	></div>

	<div class="wrap relative z-10">
		<SectionHeader
			index="04"
			title="Contact"
			description="Open for full-stack engineering and architecture inquiries."
		/>

		<div class="flex flex-wrap items-end gap-x-6 gap-y-3">
			<a
				href="mailto:{PROFILE.email}"
				class="reveal-mask display-lg break-all transition-colors hover:text-accent"
				use:reveal={{ variant: 'mask' }}
			>
				{PROFILE.email}
			</a>
			<button
				type="button"
				onclick={copyEmail}
				class="reveal eyebrow mb-2 border border-line/80 px-3.5 py-1.5 transition-colors hover:border-accent hover:text-fg"
				use:reveal={{ delay: 90 }}
			>
				{copiedEmail ? 'Copied' : 'Copy'}
			</button>
		</div>

		<ul class="mt-24">
			{#each SOCIALS as s, i (s.label)}
				<li
					class="reveal border-t border-line/70 transition-colors hover:bg-surface/35 last:border-b md:px-3 md:-mx-3"
					use:reveal={{ delay: i * 65 }}
				>
					<a
						href={s.href}
						target="_blank"
						rel="external noopener noreferrer"
						class="group flex items-baseline justify-between gap-4 py-5"
					>
						<span class="eyebrow">{s.label}</span>
						<span class="display-sm inline-flex items-center gap-2 transition-colors group-hover:text-accent">
							<span>{s.value}</span>
							<svg
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="square"
								class="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
								aria-hidden="true"
							>
								<path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" />
							</svg>
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>
