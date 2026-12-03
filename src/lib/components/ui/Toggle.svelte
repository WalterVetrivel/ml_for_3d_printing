<script lang="ts">
	/** An on/off switch built on a native checkbox, so forms and keyboards work as usual. */
	let {
		label,
		checked = $bindable(false),
		description
	}: { label: string; checked?: boolean; description?: string } = $props();
	const id = $props.id();
</script>

<div class="toggle">
	<input
		type="checkbox"
		role="switch"
		id="{id}-input"
		bind:checked
		aria-describedby={description ? `${id}-desc` : undefined}
	/>
	<label for="{id}-input">{label}</label>
	{#if description}
		<p id="{id}-desc" class="desc">{description}</p>
	{/if}
</div>

<style>
	.toggle {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: var(--space-1) var(--space-3);
	}
	label {
		font-weight: 600;
		cursor: pointer;
	}
	.desc {
		grid-column: 2;
		color: var(--muted);
		font-size: var(--step--1);
	}
	input {
		appearance: none;
		position: relative;
		inline-size: 2.75rem;
		block-size: 1.5rem;
		margin: 0;
		border: 2px solid var(--control-border);
		border-radius: 999px;
		background: var(--surface);
		cursor: pointer;
		transition:
			background-color var(--dur-fast) var(--ease),
			border-color var(--dur-fast) var(--ease);
	}
	input::before {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 0.1875rem;
		inline-size: 0.875rem;
		block-size: 0.875rem;
		border-radius: 50%;
		background: var(--control-border);
		translate: 0 -50%;
		transition:
			translate var(--dur-fast) var(--ease),
			background-color var(--dur-fast) var(--ease);
	}
	input:checked {
		background: var(--primary);
		border-color: var(--primary);
	}
	/* The knob moves to show "on"; with reduced motion it jumps instead of sliding. */
	input:checked::before {
		background: var(--on-primary);
		translate: 1.25rem -50%;
	}
	@media (prefers-reduced-motion: reduce) {
		input::before {
			transition-property: background-color;
		}
	}
	@media (forced-colors: active) {
		input {
			border-color: ButtonText;
		}
		input::before {
			background: ButtonText;
		}
		input:checked {
			background: Highlight;
		}
	}
</style>
