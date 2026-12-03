<script lang="ts">
	import PanelLeftClose from '@lucide/svelte/icons/panel-left-close';
	import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
	import { pageHref } from '#lib/paths.ts';
	import { siteName } from '#lib/content/pages.ts';
	import { settings } from '#lib/client/settings.svelte.ts';
	import MobileMenu from './MobileMenu.svelte';
	import DisplaySettings from './DisplaySettings.svelte';
	import TopNav from './TopNav.svelte';
	import Logo from './Logo.svelte';

	const id = $props.id();
</script>

<header class="topbar glass">
	<div class="menu-slot">
		<MobileMenu />
	</div>
	<div class="collapse-slot">
		<button
			type="button"
			class="icon-button"
			aria-expanded={settings.sidebarOpen}
			aria-controls="page-sidebar"
			aria-label="Page menu"
			interestfor="{id}-tip"
			onclick={() => settings.toggleSidebar()}
		>
			{#if settings.sidebarOpen}<PanelLeftClose aria-hidden="true" size={20} />{:else}<PanelLeftOpen
					aria-hidden="true"
					size={20}
				/>{/if}
		</button>
		<div id="{id}-tip" popover="hint" class="tooltip">
			{settings.sidebarOpen ? 'Collapse the page menu' : 'Expand the page menu'}
		</div>
	</div>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
	<a class="brand" href={pageHref('')}>
		<Logo />
		<span>{siteName}</span>
	</a>
	<div class="nav-slot">
		<TopNav />
	</div>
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
		border-width: 0;
		border-radius: 0;
		box-shadow: none;
	}
	/* A thin stripe in the KIOT colours along the bottom of the bar. */
	.topbar::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		block-size: 3px;
		background: var(--brand-gradient);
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
	.nav-slot {
		display: none;
		margin-inline-start: auto;
	}
	.tools {
		margin-inline-start: auto;
		display: flex;
		gap: var(--space-1);
	}
	.collapse-slot {
		display: none;
	}
	@media (width >= 60rem) {
		.menu-slot {
			display: none;
		}
		.collapse-slot {
			display: block;
		}
	}
	@media (width >= 72rem) {
		.nav-slot {
			display: block;
		}
		.tools {
			margin-inline-start: var(--space-3);
		}
	}
	@media (width < 24rem) {
		.brand {
			font-size: var(--step-0);
		}
	}
</style>
