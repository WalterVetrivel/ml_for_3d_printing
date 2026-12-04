<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import DataTable from '#lib/components/ui/DataTable.svelte';
	import type { DatasetId } from './fields.ts';
	import { cleanPrints, nozzleLog, printJobs, prints } from '#lib/data/datasets.ts';

	/**
	 * The playground's data: the dataset names in one row, and a button that opens the first
	 * 10 rows of the one in use. Each kind of model has its own dataset, so the names only show
	 * which one is loaded: the others are turned off.
	 */
	let { dataset = 'prints' }: { dataset?: DatasetId } = $props();

	type Row = Record<string, string | number | null>;
	const clean = cleanPrints();
	const sets: Record<DatasetId, { file: string; rows: Row[]; size: string }> = {
		prints: {
			file: 'prints.csv',
			rows: clean,
			size: `${clean.length} prints, after removing empty and repeated rows (${prints.length} before)`
		},
		jobs: { file: 'print_jobs.csv', rows: printJobs, size: `${printJobs.length} print jobs` },
		nozzle: {
			file: 'nozzle_temperature_log.csv',
			rows: nozzleLog,
			size: `${nozzleLog.length.toLocaleString('en')} readings, one every 5 seconds`
		}
	};
	let options = $derived(
		(Object.keys(sets) as DatasetId[]).map((id) => ({
			value: id,
			label: sets[id].file,
			disabled: id !== dataset
		}))
	);

	const id = $props.id();
	let open = $state(false);
	let set = $derived(sets[dataset]);
	let columns = $derived(
		Object.keys(set.rows[0]).map((key) => ({
			key,
			label: key,
			numeric: typeof set.rows[0][key] === 'number'
		}))
	);
</script>

<div class="dataset glass">
	<div class="bar">
		<ChoiceGroup legend="Dataset in use" {options} value={dataset} />
		<button
			type="button"
			class="button button-secondary button-small"
			aria-expanded={open}
			aria-controls="{id}-data"
			onclick={() => (open = !open)}
		>
			<ChevronDown aria-hidden="true" size={18} />
			{open ? 'Hide the data' : 'Show the data'}
		</button>
	</div>
	<div class="data" id="{id}-data" hidden={!open}>
		{#if open}
			<p class="size">{set.size}. Simulated data; no real print was measured.</p>
			<DataTable caption="First 10 rows of {set.file}" {columns} rows={set.rows.slice(0, 10)} />
		{/if}
	</div>
</div>

<style>
	.dataset {
		display: grid;
		gap: var(--space-3);
		min-inline-size: 0;
		padding: var(--space-3) var(--space-5);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2) var(--space-5);
	}
	/* Legend and options on one line. */
	.bar :global(.choices) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-4);
	}
	.bar :global(legend) {
		float: inline-start;
		margin: 0 var(--space-4) 0 0;
	}
	.button :global(svg) {
		transition: rotate calc(var(--dur) * var(--move)) var(--ease);
	}
	.button[aria-expanded='true'] :global(svg) {
		rotate: 180deg;
	}
	.data {
		display: grid;
		gap: var(--space-3);
		min-inline-size: 0;
	}
	.data[hidden] {
		display: none;
	}
	.size {
		color: var(--muted);
		font-size: var(--step--1);
	}
</style>
