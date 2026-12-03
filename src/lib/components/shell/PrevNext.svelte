<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { pages } from '#lib/content/pages.ts';
	import { pageHref } from '#lib/paths.ts';

	let { path }: { path: string } = $props();

	let index = $derived(pages.findIndex((p) => p.path === path));
	let prev = $derived(index > 0 ? pages[index - 1] : undefined);
	let next = $derived(index >= 0 && index < pages.length - 1 ? pages[index + 1] : undefined);
</script>

{#if prev || next}
	<nav class="prev-next" aria-label="Previous and next page">
		{#if prev}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
			<a class="glass prev" href={pageHref(prev.path)} rel="prev">
				<span class="dir"><ArrowLeft aria-hidden="true" size={16} /> Previous</span>
				<span class="title">{prev.title}</span>
			</a>
		{/if}
		{#if next}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
			<a class="glass next" href={pageHref(next.path)} rel="next">
				<span class="dir">Next <ArrowRight aria-hidden="true" size={16} /></span>
				<span class="title">{next.title}</span>
			</a>
		{/if}
	</nav>
{/if}

<style>
	.prev-next {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: var(--space-4);
		margin-block-start: var(--space-8);
	}
	a {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-4);
		text-decoration: none;
		transition:
			translate var(--dur-fast) var(--ease),
			box-shadow var(--dur-fast) var(--ease),
			border-color var(--dur-fast) var(--ease);
	}
	a:hover {
		translate: 0 var(--lift);
		box-shadow: var(--shadow-raised);
		border-color: var(--primary);
	}
	.next {
		text-align: end;
		grid-column: -2;
	}
	.dir {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--muted);
		font-size: var(--step--1);
	}
	.next .dir {
		justify-content: end;
	}
	.title {
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--primary);
		font-size: var(--step-1);
	}
</style>
