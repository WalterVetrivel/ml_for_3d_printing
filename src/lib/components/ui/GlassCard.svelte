<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	type Props = {
		title?: string;
		level?: 2 | 3 | 4;
		/** Makes the whole card a link to this page, through the heading link. */
		href?: string;
		icon?: Component;
		tone?: 'plain' | 'primary' | 'accent';
		children?: Snippet;
		footer?: Snippet;
	};
	let { title, level = 3, href, icon: Icon, tone = 'plain', children, footer }: Props = $props();
</script>

<article class={['card', 'glass', `tone-${tone}`, href && 'linked']}>
	{#if Icon}
		<span class="icon" aria-hidden="true"><Icon size={22} /></span>
	{/if}
	{#if title}
		<svelte:element this={`h${level}`} class="title">
			{#if href}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass resolved links -->
				<a class="card-link" {href}>{title}</a>
			{:else}
				{title}
			{/if}
		</svelte:element>
	{/if}
	{#if children}
		<div class="content">{@render children()}</div>
	{/if}
	{#if footer}
		<footer>{@render footer()}</footer>
	{/if}
</article>

<style>
	.card {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--space-3);
		padding: var(--space-5);
		container-type: inline-size;
		transition:
			translate var(--dur-fast) var(--ease),
			box-shadow var(--dur-fast) var(--ease),
			border-color var(--dur-fast) var(--ease);
	}
	.tone-primary {
		border-block-start: 3px solid var(--primary);
	}
	.tone-accent {
		border-block-start: 3px solid var(--accent);
	}
	.icon {
		display: inline-grid;
		place-items: center;
		inline-size: 2.5rem;
		block-size: 2.5rem;
		border-radius: var(--radius);
		background: var(--primary-soft);
		color: var(--primary);
	}
	.tone-accent .icon {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.title {
		font-size: var(--step-1);
	}
	.content {
		display: grid;
		gap: var(--space-3);
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-2);
	}
	/* Whole-card link: the heading link stretches over the card. */
	.card-link {
		color: inherit;
		text-decoration: none;
	}
	.card-link::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--radius);
	}
	.card-link:focus-visible {
		outline: none;
	}
	.card-link:focus-visible::after {
		outline: 3px solid var(--primary);
		outline-offset: 2px;
	}
	.linked :global(:is(a:not(.card-link), button, input, select)) {
		position: relative;
		z-index: 1;
	}
	.linked:hover {
		translate: 0 var(--lift);
		box-shadow: var(--shadow-raised);
		border-color: var(--primary);
	}
	.linked:hover .card-link {
		color: var(--primary);
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}
</style>
