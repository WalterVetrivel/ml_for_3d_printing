<script lang="ts">
	/**
	 * A short whole-number field, such as a random seed. It is a text input with a numeric
	 * keyboard (not type="number", which adds spinner buttons and changes on scroll).
	 * The caller checks the value and passes `error` when it is not valid.
	 */
	type Props = {
		label: string;
		value: string;
		hint?: string;
		error?: string;
		maxlength?: number;
		input?: HTMLInputElement;
	};
	let {
		label,
		value = $bindable(),
		hint,
		error,
		maxlength = 6,
		input = $bindable()
	}: Props = $props();
	const id = $props.id();
	let described = $derived(
		[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
	);
</script>

<div class="field">
	<label for="{id}-input">{label}</label>
	<input
		bind:this={input}
		id="{id}-input"
		type="text"
		inputmode="numeric"
		autocomplete="off"
		enterkeyhint="done"
		pattern="[0-9]+"
		{maxlength}
		bind:value
		aria-describedby={described}
		aria-invalid={error ? 'true' : undefined}
	/>
	{#if hint}
		<p id="{id}-hint" class="hint">{hint}</p>
	{/if}
	{#if error}
		<p id="{id}-error" class="error">{error}</p>
	{/if}
</div>

<style>
	.field {
		display: grid;
		gap: var(--space-1);
		justify-items: start;
	}
	label {
		font-weight: 700;
		color: var(--ink-strong);
	}
	input {
		inline-size: 8ch;
		min-block-size: 2.75rem;
		padding: var(--space-1) var(--space-3);
		font-size: max(1rem, 1em);
		font-variant-numeric: tabular-nums;
		border: 1px solid var(--control-border);
		border-radius: var(--radius-small);
		background: var(--surface);
	}
	input:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 2px;
	}
	input[aria-invalid='true'] {
		border-color: var(--danger);
		border-width: 2px;
	}
	.hint {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.error {
		color: var(--danger);
		font-weight: 700;
		font-size: var(--step--1);
	}
</style>
