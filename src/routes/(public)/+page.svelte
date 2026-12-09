<script lang="ts">
	import { page } from '$app/state';
	import ContactSection from '#lib/components/sections/ContactSection.svelte';
	import CoverSection from '#lib/components/sections/CoverSection.svelte';
	import ExperienceSection from '#lib/components/sections/ExperienceSection.svelte';
	import HeroSection from '#lib/components/sections/HeroSection.svelte';
	import ProjectsSection from '#lib/components/sections/ProjectsSection.svelte';
	import SkillsSection from '#lib/components/sections/SkillsSection.svelte';
	import { PROFILE } from '#lib/constants/profile';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const shareTitle = `${PROFILE.alias}. — Rizki Arkant | Full-Stack Web Engineer`;
	const description =
		'Selected works, systems architecture, and engineered web interfaces by Rizki Arkant (Kantz).';
	const ogImage = $derived(`${page.url.origin}/og-default.png`);
</script>

<svelte:head>
	<title>{PROFILE.name} ({PROFILE.alias}) | Full-Stack Web Engineer</title>
	<meta name="description" content={description} />

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="{PROFILE.alias}." />
	<meta property="og:url" content={page.url.href} />
	<meta property="og:title" content={shareTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:secure_url" content={ogImage} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Kantz. — Portfolio of Rizki Arkant, Full-Stack Web Engineer" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={shareTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<CoverSection />
<HeroSection />
<ProjectsSection projects={data.projects} />
<SkillsSection skills={data.skills} />
<ExperienceSection experiences={data.experiences} />
<ContactSection />
