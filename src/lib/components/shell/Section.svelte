<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	type Props = {
		id: string;
		title: string;
		/** An icon before the heading, as for the key points and the quiz. */
		icon?: Component;
		children: Snippet;
	};
	let { id, title, icon: Icon, children }: Props = $props();
</script>

<!-- tabindex="-1" lets the section take focus after a jump from the section menu. -->
<section {id} tabindex="-1" aria-labelledby="{id}-heading" class="page-section">
	<h2 id="{id}-heading">
		{#if Icon}<span class="icon" aria-hidden="true"><Icon size={22} /></span>{/if}{title}
	</h2>
	<div class="section-body">
		{@render children()}
	</div>
</section>

<style>
	.page-section {
		display: grid;
		gap: var(--space-3);
		scroll-margin-block-start: calc(var(--topbar-height) + var(--space-4));
	}
	/* A short bar in the KIOT colours under each section heading. */
	h2::after {
		content: '';
		display: block;
		inline-size: 3rem;
		block-size: 3px;
		margin-block-start: var(--space-2);
		border-radius: 2px;
		background: var(--brand-gradient);
	}
	.icon {
		display: inline-grid;
		place-items: center;
		inline-size: 2.25rem;
		block-size: 2.25rem;
		margin-inline-end: var(--space-2);
		vertical-align: -0.35em;
		border-radius: var(--radius);
		background: var(--tone-green-soft);
		color: var(--tone-green);
	}
	.section-body {
		display: grid;
		gap: var(--space-4);
		min-inline-size: 0;
	}
	/* A sub-heading sits close to what it introduces. */
	.section-body > :global(:is(h3, h4) + *) {
		margin-block-start: calc(var(--space-2) - var(--space-4));
	}
	.page-section:focus {
		outline: none;
	}
</style>
