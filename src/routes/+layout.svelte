<script lang="ts">
	import '@fontsource/nunito/latin-400.css';
	import '@fontsource/nunito/latin-600.css';
	import '@fontsource/nunito/latin-700.css';
	import '@fontsource/nunito/latin-800.css';
	import '@fontsource/poppins/latin-500.css';
	import '@fontsource/poppins/latin-600.css';
	import '@fontsource/poppins/latin-700.css';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount, tick } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { settings, motionAllowed } from '#lib/client/settings.svelte.ts';
	import { startHints, wireHints } from '#lib/client/hints.ts';
	import SiteHeader from '#lib/components/shell/SiteHeader.svelte';
	import SiteFooter from '#lib/components/shell/SiteFooter.svelte';
	import PageMenu from '#lib/components/shell/PageMenu.svelte';
	import BackToTop from '#lib/components/shell/BackToTop.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		const stopSettings = settings.start();
		const stopHints = startHints();
		return () => {
			stopSettings();
			stopHints();
		};
	});

	// New page content may hold tooltips that need their ARIA wired.
	afterNavigate(() => {
		void tick().then(() => wireHints());
	});

	// Cross-fade between pages where the browser supports it and motion is allowed.
	onNavigate((navigation) => {
		if (!document.startViewTransition || !motionAllowed()) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>

<div class="shapes" aria-hidden="true">
	<div class="shape one"></div>
	<div class="shape two"></div>
</div>

<SiteHeader />

<div class="shell">
	<div class="sidebar">
		<PageMenu />
	</div>
	<main id="main" tabindex="-1">
		{@render children()}
	</main>
</div>

<SiteFooter />
<BackToTop />

<style>
	.skip-link {
		position: absolute;
		inset-inline-start: var(--space-4);
		inset-block-start: -4rem;
		z-index: 100;
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius);
		background: var(--primary);
		color: var(--on-primary);
		font-weight: 700;
	}
	.skip-link:focus {
		inset-block-start: var(--space-3);
	}

	/* Soft blurred shapes behind the glass. Decorative only. */
	.shapes {
		position: fixed;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
	}
	.shape {
		position: absolute;
		border-radius: 50%;
		filter: blur(80px);
		opacity: 0.4;
	}
	.one {
		inline-size: 32rem;
		block-size: 32rem;
		inset-block-start: -8rem;
		inset-inline-end: -6rem;
		background: light-dark(#bccbf2, #22409a);
	}
	.two {
		inline-size: 28rem;
		block-size: 28rem;
		inset-block-end: -10rem;
		inset-inline-start: -8rem;
		background: light-dark(#fbd3bf, #6b2a1a);
	}

	.shell {
		flex: 1;
		inline-size: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-inline-size: 90rem;
		margin-inline: auto;
	}
	.sidebar {
		display: none;
	}
	@media (width >= 60rem) {
		.shell {
			grid-template-columns: 15rem minmax(0, 1fr);
			gap: var(--space-5);
		}
		.sidebar {
			display: block;
			position: sticky;
			inset-block-start: var(--topbar-height);
			align-self: start;
			max-block-size: calc(100svh - var(--topbar-height));
			overflow-y: auto;
			padding: var(--space-5) var(--space-3);
		}
	}
	main {
		/* Room at the bottom so the back to top button never covers the last lines. */
		padding: 0 var(--space-4) var(--space-8);
	}
	main:focus {
		outline: none;
	}

	/* View transition between pages: a short cross-fade. */
	:global(::view-transition-old(root)),
	:global(::view-transition-new(root)) {
		animation-duration: var(--dur);
	}
</style>
