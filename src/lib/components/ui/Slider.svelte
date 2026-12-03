<script lang="ts">
	/** A labelled native range input with its value shown beside the label. */
	type Props = {
		label: string;
		value?: number;
		min?: number;
		max?: number;
		step?: number;
		/** Turns the value into text, for example with a unit: (v) => `${v} °C`. */
		format?: (value: number) => string;
		description?: string;
	};
	let {
		label,
		value = $bindable(50),
		min = 0,
		max = 100,
		step = 1,
		format = (v) => String(v),
		description
	}: Props = $props();
	const id = $props.id();

	// Sets the custom properties that colour the filled part of the track (no inline styles).
	function track(input: HTMLInputElement) {
		$effect(() => {
			input.style.setProperty('--attr-min', String(min));
			input.style.setProperty('--attr-max', String(max));
			input.style.setProperty('--control-value', String(value));
		});
	}
</script>

<div class="slider">
	<div class="row">
		<label for="{id}-input">{label}</label>
		<output for="{id}-input">{format(value)}</output>
	</div>
	<input
		type="range"
		id="{id}-input"
		{min}
		{max}
		{step}
		bind:value
		aria-valuetext={format(value)}
		aria-describedby={description ? `${id}-desc` : undefined}
		{@attach track}
	/>
	{#if description}
		<p id="{id}-desc" class="desc">{description}</p>
	{/if}
</div>

<style>
	.slider {
		display: grid;
		gap: var(--space-1);
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
	}
	label {
		font-weight: 600;
	}
	output {
		font-variant-numeric: tabular-nums;
		font-weight: 800;
		color: var(--primary);
	}
	.desc {
		color: var(--muted);
		font-size: var(--step--1);
	}
	input {
		--slider-track-size: 0.5rem;
		--slider-thumb-size: 1.25rem;
		--slider-track-color: var(--control-border);
		--slider-fill-color: var(--primary);
		--slider-thumb-color: var(--primary);
		--slider-direction: to right;
		--attr-min: 0;
		--attr-max: 100;
		--control-value: 50;
		--slider-progress: calc(
			(var(--control-value) - var(--attr-min)) / (var(--attr-max) - var(--attr-min)) * 100%
		);
		appearance: none;
		inline-size: 100%;
		block-size: 2.5rem;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}
	input:dir(rtl) {
		--slider-direction: to left;
	}
	input::-webkit-slider-runnable-track {
		block-size: var(--slider-track-size);
		border: 0;
		border-radius: 999px;
		background: linear-gradient(
			var(--slider-direction),
			var(--slider-fill-color) var(--slider-progress),
			var(--slider-track-color) var(--slider-progress)
		);
	}
	input::-webkit-slider-thumb {
		appearance: none;
		inline-size: var(--slider-thumb-size);
		block-size: var(--slider-thumb-size);
		margin-block-start: calc((var(--slider-track-size) - var(--slider-thumb-size)) / 2);
		border: 2px solid var(--surface);
		border-radius: 50%;
		background: var(--slider-thumb-color);
		box-shadow: var(--shadow);
		transition: scale var(--dur-fast) var(--ease);
	}
	input:active::-webkit-slider-thumb {
		scale: calc(1 + 0.1 * var(--move));
	}
	input::-moz-range-track {
		block-size: var(--slider-track-size);
		border: 0;
		border-radius: 999px;
		background: var(--slider-track-color);
	}
	input::-moz-range-progress {
		block-size: var(--slider-track-size);
		border-radius: 999px;
		background: var(--slider-fill-color);
	}
	input::-moz-range-thumb {
		inline-size: var(--slider-thumb-size);
		block-size: var(--slider-thumb-size);
		border: 2px solid var(--surface);
		border-radius: 50%;
		background: var(--slider-thumb-color);
	}
	input:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 4px;
	}
</style>
