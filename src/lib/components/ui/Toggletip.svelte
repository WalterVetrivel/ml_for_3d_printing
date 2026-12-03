<script lang="ts">
	import type { Snippet } from 'svelte';
	import Info from '@lucide/svelte/icons/info';

	/**
	 * An "i" button that shows a short note on hover, focus, tap or click.
	 * `label` names the button, for example "More about features".
	 */
	let { label, children }: { label: string; children: Snippet } = $props();
	const id = $props.id();
</script>

<button
	type="button"
	class="toggletip-button"
	interestfor="{id}-tip"
	popovertarget="{id}-tip"
	popovertargetaction="show"
	aria-label={label}
>
	<Info aria-hidden="true" size={18} />
</button><span id="{id}-tip" popover="hint" class="tooltip">{@render children()}</span>

<style>
	.toggletip-button {
		display: inline-grid;
		place-items: center;
		inline-size: 1.75rem;
		block-size: 1.75rem;
		margin-inline: 0.125rem;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 50%;
		background: transparent;
		color: var(--primary);
		vertical-align: middle;
		transition:
			background-color var(--dur-fast) var(--ease),
			scale var(--dur-fast) var(--ease);
	}
	/* A larger hit area than the visible circle (WCAG 2.5.8). */
	.toggletip-button {
		position: relative;
	}
	.toggletip-button::after {
		content: '';
		position: absolute;
		inset: -0.375rem;
	}
	.toggletip-button:hover,
	.toggletip-button:is(:interest-source, :global(.interest-source)),
	.toggletip-button:global([aria-expanded='true']) {
		background: var(--primary-soft);
	}
	.toggletip-button:active {
		scale: var(--press);
	}
</style>
