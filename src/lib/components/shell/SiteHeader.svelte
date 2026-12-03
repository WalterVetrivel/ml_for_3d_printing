<script lang="ts">
	import { pageHref } from '#lib/paths.ts';
	import { siteName } from '#lib/content/pages.ts';
	import MobileMenu from './MobileMenu.svelte';
	import DisplaySettings from './DisplaySettings.svelte';
	import Logo from './Logo.svelte';
</script>

<header class="topbar glass">
	<div class="menu-slot">
		<MobileMenu />
	</div>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
	<a class="brand" href={pageHref('')}>
		<Logo />
		<span>{siteName}</span>
	</a>
	<div class="tools">
		<DisplaySettings />
	</div>
</header>

<style>
	.topbar {
		position: sticky;
		inset-block-start: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: var(--space-2);
		block-size: var(--topbar-height);
		padding-inline: var(--space-3);
		border-width: 0 0 1px;
		border-radius: 0;
		box-shadow: none;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		color: var(--ink-strong);
		font-family: var(--font-heading);
		font-weight: 600;
		font-size: var(--step-1);
		text-decoration: none;
		white-space: nowrap;
	}
	.brand:hover {
		color: var(--primary);
	}
	.tools {
		margin-inline-start: auto;
		display: flex;
		gap: var(--space-1);
	}
	@media (width >= 60rem) {
		.menu-slot {
			display: none;
		}
	}
	@media (width < 24rem) {
		.brand {
			font-size: var(--step-0);
		}
	}
</style>
