<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * A word in running text with a short definition. The word is a button with a dotted
	 * underline; the definition opens on hover, focus, tap or click.
	 */
	let { term, children }: { term: string; children: Snippet } = $props();
	const id = $props.id();
</script>

<button
	type="button"
	class="term"
	interestfor="{id}-def"
	popovertarget="{id}-def"
	popovertargetaction="show"
>
	{term}
</button><span id="{id}-def" popover="hint" class="tooltip">
	<strong>{term}:</strong>
	{@render children()}
</span>

<style>
	.term {
		display: inline;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: 700;
		text-decoration: underline dotted var(--primary);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25em;
		cursor: help;
		border-radius: var(--radius-small);
		transition:
			background-color var(--dur-fast) var(--ease),
			color var(--dur-fast) var(--ease);
	}
	.term:hover,
	.term:is(:interest-source, :global(.interest-source)),
	.term:global([aria-expanded='true']) {
		background: var(--primary-soft);
		color: var(--ink-strong);
	}
</style>
