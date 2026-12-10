<script module lang="ts">
	export interface NavLinkItem {
		readonly id: string;
		readonly num: string;
		readonly label: string;
		readonly activeClass: string;
	}
</script>

<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { ADMIN_HINT_COOKIE_NAME } from '#lib/constants/auth';
	import { publicNav } from '#lib/stores/public-nav.svelte';
	import SiteNavDesktop from './SiteNavDesktop.svelte';
	import SiteNavMobile from './SiteNavMobile.svelte';

	const LINKS: readonly NavLinkItem[] = [
		{ id: 'projects', num: '01', label: 'Work', activeClass: 'bg-plum text-fg' },
		{ id: 'skills', num: '02', label: 'Skills', activeClass: 'bg-teal text-canvas' },
		{ id: 'experience', num: '03', label: 'Experience', activeClass: 'bg-fg text-canvas' },
		{ id: 'contact', num: '04', label: 'Contact', activeClass: 'bg-accent text-canvas' }
	];

	let active = $state('');
	let time = $state('');
	let progress = $state(0);
	let isAuthenticated = $state(false);

	let pct = $derived(String(Math.round(progress * 100)).padStart(3, '0'));

	let sectionObserver: IntersectionObserver | null = null;

	function hasAdminHintCookie(): boolean {
		return document.cookie
			.split(';')
			.some((part) => part.trim() === `${ADMIN_HINT_COOKIE_NAME}=1`);
	}

	function clearStaleAdminHintCookie(): void {
		document.cookie = `${ADMIN_HINT_COOKIE_NAME}=; path=/; max-age=0; samesite=lax`;
	}

	function observeSections() {
		sectionObserver?.disconnect();
		sectionObserver = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) {
						active = e.target.id === 'about' || e.target.id === 'cover' ? '' : e.target.id;
					}
				}
			},
			{ rootMargin: '-42% 0px -50% 0px' }
		);
		for (const id of ['cover', 'about', ...LINKS.map((l) => l.id)]) {
			const el = document.getElementById(id);
			if (el) sectionObserver.observe(el);
		}
	}

	onMount(() => {
		const fmt = new Intl.DateTimeFormat('en-GB', {
			hour: '2-digit',
			minute: '2-digit',
			hour12: false,
			timeZone: 'Asia/Jakarta'
		});
		const tick = () => (time = fmt.format(new Date()));
		tick();
		const timer = window.setInterval(tick, 30_000);

		observeSections();

		let raf = 0;
		const onScroll = () => {
			if (raf) return;
			raf = window.requestAnimationFrame(() => {
				raf = 0;
				const max = document.documentElement.scrollHeight - window.innerHeight;
				progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
			});
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		onScroll();

		let authController: AbortController | null = null;
		const syncAuthSession = () => {
			authController?.abort();

			// Zero serverless hits for anonymous visitors without the non-HttpOnly hint cookie
			if (!hasAdminHintCookie()) {
				isAuthenticated = false;
				return;
			}

			authController = new AbortController();
			fetch('/api/auth/get-session', {
				credentials: 'same-origin',
				cache: 'no-store',
				signal: authController.signal
			})
				.then(async (res) => {
					if (!res.ok) return { ok: false as const, authed: false };
					const payload: unknown = await res.json();
					const authed = Boolean(
						payload && typeof payload === 'object' && 'user' in payload && payload.user
					);
					return { ok: true as const, authed };
				})
				.then(({ ok, authed }) => {
					isAuthenticated = authed;
					if (ok && !authed) {
						clearStaleAdminHintCookie();
					}
				})
				.catch(() => {
					// Ignore abort or offline errors on optional session check
				});
		};

		syncAuthSession();

		const onVisibilityChange = () => {
			if (document.visibilityState === 'visible') {
				syncAuthSession();
			}
		};
		document.addEventListener('visibilitychange', onVisibilityChange);

		return () => {
			authController?.abort();
			document.removeEventListener('visibilitychange', onVisibilityChange);
			window.clearInterval(timer);
			sectionObserver?.disconnect();
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (raf) window.cancelAnimationFrame(raf);
		};
	});

	afterNavigate(() => {
		publicNav.sidebarOpen = false;
		observeSections();
	});
</script>

<SiteNavDesktop
	links={LINKS}
	{active}
	{progress}
	{pct}
	{time}
	{isAuthenticated}
	hidden={publicNav.navHidden}
/>

<SiteNavMobile
	links={LINKS}
	{active}
	{progress}
	{pct}
	{time}
	{isAuthenticated}
	hidden={publicNav.navHidden}
/>
