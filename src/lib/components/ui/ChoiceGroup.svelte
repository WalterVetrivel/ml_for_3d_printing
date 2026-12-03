<script lang="ts" generics="T extends string">
	/**
	 * A group of radio buttons (pick one) or checkboxes (pick any) with a legend, an optional hint
	 * and an inline error. Options can be turned off, for example a feature that cannot be used.
	 */
	type Option = { value: T; label: string; disabled?: boolean };
	type Props = {
		legend: string;
		options: Option[];
		/** A list of values for checkboxes, one value for radio buttons. */
		value: T | T[];
		multiple?: boolean;
		hint?: string;
		error?: string;
		inline?: boolean;
		onchange?: () => void;
	};
	let {
		legend,
		options,
		value = $bindable(),
		multiple = false,
		hint,
		error,
		inline = true,
		onchange
	}: Props = $props();
	const id = $props.id();

	let described = $derived(
		[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
	);
	let list = $derived(Array.isArray(value) ? value : [value]);

	function change(v: T, checked: boolean) {
		if (multiple) {
			// Keep the options' order, so the features list reads the same each time.
			value = checked
				? options.map((o) => o.value).filter((o) => o === v || list.includes(o))
				: list.filter((o) => o !== v);
		} else if (checked) {
			value = v;
		}
		onchange?.();
	}
</script>

<fieldset class={['choices', inline && 'inline']} aria-describedby={described}>
	<legend>{legend}</legend>
	{#if hint}
		<p id="{id}-hint" class="hint">{hint}</p>
	{/if}
	<div class="options">
		{#each options as o (o.value)}
			<label class={[o.disabled && 'off']}>
				<input
					type={multiple ? 'checkbox' : 'radio'}
					name={id}
					value={o.value}
					checked={list.includes(o.value)}
					disabled={o.disabled}
					aria-invalid={error ? 'true' : undefined}
					onchange={(e) => change(o.value, e.currentTarget.checked)}
				/>
				{o.label}
			</label>
		{/each}
	</div>
	{#if error}
		<p id="{id}-error" class="error">{error}</p>
	{/if}
</fieldset>

<style>
	.choices {
		display: grid;
		gap: var(--space-2);
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		padding: 0;
		margin-block-end: var(--space-1);
		font-weight: 700;
		color: var(--ink-strong);
	}
	.hint {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.options {
		display: grid;
		gap: var(--space-1);
	}
	.inline .options {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
	}
	label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 2.75rem;
		cursor: pointer;
	}
	label.off {
		color: var(--muted);
		cursor: not-allowed;
	}
	input {
		inline-size: 1.25rem;
		block-size: 1.25rem;
		margin: 0;
		accent-color: var(--primary);
		cursor: inherit;
	}
	input:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 2px;
	}
	.error {
		color: var(--danger);
		font-weight: 700;
		font-size: var(--step--1);
	}
</style>
