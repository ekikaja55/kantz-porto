<script lang="ts">
	import { PROFILE } from '#lib/constants/profile';
	const year = new Date().getFullYear();
</script>

<footer class="relative overflow-x-clip border-t border-line/60 bg-canvas">
	<!-- Soft, restrained velvet wash blending seamlessly down to the bottom edge -->
	<div
		class="pointer-events-none absolute inset-0"
		style="background: radial-gradient(ellipse 85% 90% at 50% 62%, rgba(75, 38, 47, 0.2) 0%, rgba(214, 58, 47, 0.04) 44%, transparent 78%);"
		aria-hidden="true"
	></div>

	<div class="wrap relative z-10 pt-20 md:pt-28">
		<div>
			<p class="eyebrow">Next project</p>
			<a
				href={PROFILE.whatsapp.link}
				target="_blank"
				rel="external noopener noreferrer"
				class="display-md mt-4 inline-flex items-baseline gap-3 transition-colors hover:text-accent"
			>
				<span>Have something to build?</span>
			</a>
		</div>

		<div class="eyebrow mt-16 flex flex-wrap justify-between gap-4 border-t border-line/60 pt-6">
			<span>© {year} {PROFILE.name}</span>
			<span>Engineered in Surabaya, ID</span>
		</div>
	</div>

	<div class="wrap relative z-10 mt-10 pb-4 md:mt-14 md:pb-6">
		<p
			class="pointer-events-none select-none text-center font-display leading-[0.86] tracking-[-0.04em] text-fg text-[clamp(5.5rem,24vw,22rem)]"
			aria-hidden="true"
		>
			{PROFILE.alias}<span class="text-accent">.</span>
		</p>
	</div>
</footer>
