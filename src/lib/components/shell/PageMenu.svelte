<script lang="ts">
	import type { Component } from 'svelte';
	import House from '@lucide/svelte/icons/house';
	import Brain from '@lucide/svelte/icons/brain';
	import Database from '@lucide/svelte/icons/database';
	import ChartScatter from '@lucide/svelte/icons/chart-scatter';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import UserRound from '@lucide/svelte/icons/user-round';
	import { page } from '$app/state';
	import { pageHref } from '#lib/paths.ts';
	import { pages } from '#lib/content/pages.ts';

	let { label = 'Pages' }: { label?: string } = $props();

	const icons: Record<string, Component> = {
		'': House,
		'what-is-ml/': Brain,
		'data/': Database,
		'models/': ChartScatter,
		'playground/': FlaskConical,
		'resources/': BookOpen,
		'about/': UserRound
	};
</script>

<nav class="page-menu" aria-label={label}>
	<ul>
		{#each pages as link (link.path)}
			{@const Icon = icons[link.path] ?? House}
			{@const href = pageHref(link.path)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
				<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>
					<Icon aria-hidden="true" size={20} />
					<span>{link.title}</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	ul {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-block-size: 2.75rem;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		color: var(--ink);
		font-weight: 600;
		text-decoration: none;
		transition:
			background-color var(--dur-fast) var(--ease),
			color var(--dur-fast) var(--ease),
			translate var(--dur-fast) var(--ease);
	}
	a :global(svg) {
		flex: none;
		color: var(--muted);
		transition: color var(--dur-fast) var(--ease);
	}
	a:hover {
		background: var(--primary-soft);
		color: var(--ink-strong);
		translate: calc(var(--lift) * -1) 0;
	}
	a:hover :global(svg) {
		color: var(--primary);
	}
	/* The current page is shown by weight, a bar and colour, not colour alone. */
	a[aria-current='page'] {
		position: relative;
		background: var(--primary-soft);
		color: var(--primary);
		font-weight: 800;
	}
	a[aria-current='page'] :global(svg) {
		color: var(--primary);
	}
	a[aria-current='page']::before {
		content: '';
		position: absolute;
		inset-block: var(--space-2);
		inset-inline-start: 0;
		border-inline-start: 3px solid var(--primary);
	}
	@media (forced-colors: active) {
		a[aria-current='page']::before {
			border-color: Highlight;
		}
	}
</style>
