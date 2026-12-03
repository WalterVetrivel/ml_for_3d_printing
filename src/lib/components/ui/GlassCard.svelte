<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	type Props = {
		title?: string;
		level?: 2 | 3 | 4;
		/** Makes the whole card a link to this page, through the heading link. */
		href?: string;
		icon?: Component;
		tone?: 'plain' | 'primary' | 'accent';
		/** Colour of the icon badge, from the KIOT logo palette. */
		iconTone?: 'navy' | 'sky' | 'green' | 'orange' | 'purple';
		/** Smaller padding and text, for rows of three short cards. */
		compact?: boolean;
		children?: Snippet;
		footer?: Snippet;
	};
	let {
		title,
		level = 3,
		href,
		icon: Icon,
		tone = 'plain',
		iconTone,
		compact = false,
		children,
		footer
	}: Props = $props();
</script>

<article class={['card', 'glass', `tone-${tone}`, href && 'linked', compact && 'compact']}>
	{#if Icon}
		<span class={['icon', iconTone && `icon-${iconTone}`]} aria-hidden="true">
			<Icon size={22} />
		</span>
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
	.icon {
		display: inline-grid;
		place-items: center;
		inline-size: 2.5rem;
		block-size: 2.5rem;
		border-radius: var(--radius);
		background: var(--primary-soft);
		color: var(--primary);
	}
	.icon-navy {
		background: var(--tone-navy-soft);
		color: var(--tone-navy);
	}
	.icon-sky {
		background: var(--tone-sky-soft);
		color: var(--tone-sky);
	}
	.icon-green {
		background: var(--tone-green-soft);
		color: var(--tone-green);
	}
	.icon-orange {
		background: var(--tone-orange-soft);
		color: var(--tone-orange);
	}
	.icon-purple {
		background: var(--tone-purple-soft);
		color: var(--tone-purple);
	}
	.tone-accent .icon {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.title {
		font-size: var(--step-1);
	}
	.compact {
		gap: var(--space-2);
		padding: var(--space-4);
		font-size: var(--step--1);
	}
	.compact .title {
		font-size: var(--step-0);
	}
	.compact .icon {
		inline-size: 2.25rem;
		block-size: 2.25rem;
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
