<script lang="ts">
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import Button from '#lib/components/ui/Button.svelte';
	import NumberField from '#lib/components/ui/NumberField.svelte';

	/**
	 * The seed field, Train and Reset buttons shared by every playground tab. While a model trains,
	 * the Train button says "Training…" and ignores clicks, but keeps keyboard focus.
	 */
	type Props = {
		seed: string;
		seedError?: string;
		seedInput?: HTMLInputElement;
		busy: boolean;
		action?: string;
		ontrain: () => void;
		onreset: () => void;
	};
	let {
		seed = $bindable(),
		seedError,
		seedInput = $bindable(),
		busy,
		action = 'Train',
		ontrain,
		onreset
	}: Props = $props();
</script>

<div class="bar">
	<NumberField
		label="Random seed"
		bind:value={seed}
		bind:input={seedInput}
		error={seedError}
		hint="The same seed always gives the same results."
	/>
	<div class="buttons">
		<Button aria-disabled={busy} onclick={() => !busy && ontrain()}>
			{busy ? 'Training…' : action}
		</Button>
		<Button variant="ghost" onclick={onreset}>
			<RotateCcw aria-hidden="true" size={18} /> Reset
		</Button>
	</div>
</div>

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--space-4);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.buttons :global([aria-disabled='true']) {
		cursor: progress;
		opacity: 0.75;
	}
</style>
