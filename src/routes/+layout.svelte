<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { pageHref } from '#lib/paths.ts';
	import { pages, siteName } from '#lib/content/pages.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	function isCurrent(path: string): boolean {
		return page.url.pathname === pageHref(path);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>

<header>
	<p class="site-name">{siteName}</p>
	<nav aria-label="Pages">
		<ul>
			{#each pages as link (link.path)}
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
					<a href={pageHref(link.path)} aria-current={isCurrent(link.path) ? 'page' : undefined}>
						{link.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<main id="main" tabindex="-1">
	{@render children()}
</main>

<footer>
	<p>All data on this site is simulated for teaching.</p>
	<p>
		<a href="https://github.com/WalterVetrivel/ml_for_3d_printing" rel="noopener noreferrer">
			Source code on GitHub
		</a>
	</p>
</footer>

<style>
	.skip-link {
		position: absolute;
		left: 1rem;
		top: -3rem;
		padding: 0.5rem 1rem;
		background: #22409a;
		color: #fff;
		border-radius: 0.5rem;
	}
	.skip-link:focus {
		top: 1rem;
	}
	header,
	main,
	footer {
		max-width: 47.5rem;
		margin-inline: auto;
		padding: 1rem;
	}
	.site-name {
		font-weight: 700;
	}
	nav ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		padding: 0;
		list-style: none;
	}
	nav a[aria-current='page'] {
		font-weight: 700;
	}
	main:focus {
		outline: none;
	}
</style>
