<script lang="ts">
	import HeroPoster from '#lib/components/hero/HeroPoster.svelte';
	import { PROFILE } from '#lib/constants/profile';

	const nameParts = PROFILE.name.split(' ');
	const firstName = nameParts[0] ?? PROFILE.name;
	const middleName = nameParts[1] ?? PROFILE.alias;
</script>

<section id="about" class="relative overflow-hidden">
	<HeroPoster class="absolute inset-0" />

	<!-- Seamless dark melt from CoverSection into the Velvet Hero stage -->
	<div
		class="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-canvas via-canvas/55 to-transparent"
		aria-hidden="true"
	></div>
	<!-- Seamless dark melt from Hero into Selected Work -->
	<div
		class="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-28 bg-gradient-to-t from-canvas via-canvas/55 to-transparent"
		aria-hidden="true"
	></div>

	<div
		class="wrap relative z-10 flex min-h-[100dvh] flex-col justify-end pb-16 pt-52 md:pb-24 md:pt-32"
	>
		<p class="eyebrow mb-6 inline-flex items-center gap-2.5 !text-fg/90 md:mb-8 md:!text-muted">
			<span class="size-1.5 shrink-0 bg-accent" aria-hidden="true"></span>
			<span>{PROFILE.roles[0]} · Surabaya, ID</span>
		</p>

		<h1 class="display-xl">
			{firstName}<br />
			<span class="italic text-accent">{middleName}</span>
		</h1>

		<div class="mt-14 grid gap-10 border-t border-line/80 pt-8 md:mt-16 md:grid-cols-12 md:gap-12">
			<p class="body-lg text-fg/90 md:col-span-7">{PROFILE.bio}</p>

			<dl class="eyebrow grid grid-cols-1 gap-6 sm:grid-cols-2 md:col-span-4 md:col-start-9 md:grid-cols-1">
				<div>
					<dt class="text-muted">Education</dt>
					<dd class="mt-1.5 text-fg">{PROFILE.education.institution}</dd>
				</div>
				<div>
					<dt class="text-muted">Status</dt>
					<dd class="mt-1.5 text-fg">{PROFILE.education.status}</dd>
				</div>
			</dl>
		</div>

		<div class="mt-12 flex flex-wrap items-center gap-x-6 gap-y-5 md:mt-14">
			<div class="flex flex-wrap items-center gap-3.5">
				<a
					href="#projects"
					class="group eyebrow inline-flex items-center gap-2.5 border border-accent bg-accent px-6 py-3.5 !text-canvas transition-colors hover:bg-transparent hover:!text-fg"
				>
					<span>View work</span>
					<svg
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="square"
						class="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
						aria-hidden="true"
					>
						<path d="M8 3.5V12.5M4 8.5L8 12.5L12 8.5" />
					</svg>
				</a>
				<a
					href="#contact"
					class="group eyebrow inline-flex items-center gap-2.5 border border-fg/35 px-6 py-3.5 !text-fg transition-colors hover:border-accent hover:!text-accent"
				>
					<span>Contact</span>
					<svg
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="square"
						class="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
						aria-hidden="true"
					>
						<path d="M8 3.5V12.5M4 8.5L8 12.5L12 8.5" />
					</svg>
				</a>
			</div>

			<span class="hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true"></span>

			<div class="eyebrow flex items-center gap-3">
				<span class="text-muted">CV</span>
				<a
					href={PROFILE.cv.en}
					download
					rel="external"
					class="link-line pb-0.5 !text-fg transition-colors hover:!text-accent"
				>
					English
				</a>
				<span class="text-line">/</span>
				<a
					href={PROFILE.cv.id}
					download
					rel="external"
					class="link-line pb-0.5 !text-muted transition-colors hover:!text-fg"
				>
					Indonesia
				</a>
			</div>
		</div>
	</div>
</section>
