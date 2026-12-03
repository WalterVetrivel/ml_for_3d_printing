<script lang="ts">
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import DataTable from '#lib/components/ui/DataTable.svelte';
	import type { DatasetId } from './fields.ts';
	import { cleanPrints, nozzleLog, printJobs, prints } from '#lib/data/datasets.ts';

	/**
	 * The playground's data: pick a dataset to see its size, columns and first 10 rows.
	 * Choosing a tab picks the dataset that tab uses.
	 */
	let { dataset = $bindable('prints') }: { dataset?: DatasetId } = $props();

	type Row = Record<string, string | number | null>;
	const clean = cleanPrints();
	const sets: Record<
		DatasetId,
		{ file: string; rows: Row[]; size: string; usedBy: string; about: string }
	> = {
		prints: {
			file: 'prints.csv',
			rows: clean,
			size: `${clean.length} prints (${prints.length} before cleaning)`,
			usedBy: 'Regression, classification and clustering',
			about:
				'One row per test print: its settings, the measured strength and roughness, and whether it passed. Empty and repeated rows are removed first, as in Lab 1.'
		},
		jobs: {
			file: 'print_jobs.csv',
			rows: printJobs,
			size: `${printJobs.length} print jobs`,
			usedBy: 'Clustering',
			about: 'The settings of past print jobs, with no results. Good for finding groups.'
		},
		nozzle: {
			file: 'nozzle_temperature_log.csv',
			rows: nozzleLog,
			size: `${nozzleLog.length.toLocaleString('en')} readings`,
			usedBy: 'Anomaly detection',
			about:
				'The nozzle temperature every 5 seconds during one long print, with the kind of fault, if any.'
		}
	};
	const options = (Object.keys(sets) as DatasetId[]).map((id) => ({
		value: id,
		label: sets[id].file
	}));

	let set = $derived(sets[dataset]);
	let columns = $derived(
		Object.keys(set.rows[0]).map((key) => ({
			key,
			label: key,
			numeric: typeof set.rows[0][key] === 'number'
		}))
	);
</script>

<div class="dataset">
	<ChoiceGroup legend="Dataset" {options} bind:value={dataset} inline={false} />
	<dl class="facts">
		<div>
			<dt>Rows</dt>
			<dd>{set.size}</dd>
		</div>
		<div>
			<dt>Used by</dt>
			<dd>{set.usedBy}</dd>
		</div>
	</dl>
	<p>{set.about}</p>
	<DataTable caption="First 10 rows of {set.file}" {columns} rows={set.rows.slice(0, 10)} />
	<p class="note">Simulated data from the lab notebooks. No real print was measured.</p>
</div>

<style>
	.dataset {
		display: grid;
		gap: var(--space-4);
		min-inline-size: 0;
	}
	.facts {
		display: grid;
		gap: var(--space-2);
		margin: 0;
	}
	dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	dd {
		margin: 0;
	}
	.note {
		color: var(--muted);
		font-size: var(--step--1);
	}
</style>
