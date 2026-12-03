<script lang="ts">
	import { page } from '$app/state';
	import { pageHref } from '#lib/paths.ts';
	import { pages } from '#lib/content/pages.ts';

	/** The page links in the top bar, on wide screens. The left menu has the same links. */
</script>

<nav class="top-nav" aria-label="Main">
	<ul>
		{#each pages as link (link.path)}
			{@const href = pageHref(link.path)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
				<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{link.title}</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	ul {
		display: flex;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: block;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		color: var(--ink);
		font-size: var(--step--1);
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
		transition: background-color var(--dur-fast) var(--ease);
	}
	a:hover {
		background: var(--primary-soft);
		color: var(--ink-strong);
	}
	a[aria-current='page'] {
		background: var(--tone-navy-soft);
		color: var(--tone-navy);
		font-weight: 800;
	}
</style>
