<script lang="ts">
	import { untrack } from 'svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import ChoiceGroup from '#lib/components/ui/ChoiceGroup.svelte';
	import MetricTile from '#lib/components/ui/MetricTile.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import type { ModelWorker } from '#lib/client/ml-worker.ts';
	import { nozzleLog } from '#lib/data/datasets.ts';
	import type { AnomalyModel, AnomalyResult } from '#lib/ml/playground.ts';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import { readSeed, SEED } from './fields.ts';
	import TrainBar from './TrainBar.svelte';

	/** Anomaly detection on the nozzle temperature log. */
	let { worker }: { worker: ModelWorker | null } = $props();

	const modelOptions: { value: AnomalyModel; label: string }[] = [
		{ value: 'isolation', label: 'Isolation Forest' },
		{ value: 'zscore', label: 'Z-score rule' }
	];

	let model = $state<AnomalyModel>('isolation');
	let contamination = $state(2);
	let seed = $state(String(SEED));
	let seedInput = $state<HTMLInputElement>();

	let busy = $state(false);
	let seedError = $state('');
	let error = $state('');
	let changed = $state(false);
	let result = $state<AnomalyResult | null>(null);
	let used = $state<{ model: AnomalyModel; contamination: number } | null>(null);

	async function train() {
		const s = readSeed(seed);
		seedError = typeof s === 'string' ? s : '';
		if (typeof s === 'string') return seedInput?.focus();
		if (!worker) return;
		busy = true;
		error = '';
		const settings = { model, contamination };
		try {
			const r = await worker.run<AnomalyResult>({
				kind: 'anomaly',
				model,
				contamination: contamination / 100,
				seed: s
			});
			if (!r) return;
			result = r;
			used = settings;
			changed = false;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Training failed.';
		} finally {
			busy = false;
		}
	}

	function reset() {
		model = 'isolation';
		contamination = 2;
		seed = String(SEED);
		seedError = '';
		void train();
	}

	$effect(() => {
		if (worker && !result) untrack(() => void train());
	});

	const line = {
		name: 'Nozzle temperature',
		points: nozzleLog.map((r) => ({ x: r.time_min, y: r.nozzle_temp_c })),
		slot: 0,
		draw: 'line' as const
	};
	let series = $derived(
		result
			? [
					line,
					{
						name: 'Flagged as unusual',
						points: result.flagged.map((i) => ({
							x: nozzleLog[i].time_min,
							y: nozzleLog[i].nozzle_temp_c,
							label: `Minute ${nozzleLog[i].time_min.toFixed(1)}: ${nozzleLog[i].fault === 'none' ? 'no fault' : nozzleLog[i].fault.replaceAll('_', ' ')}`
						})),
						slot: 3,
						draw: 'points' as const
					}
				]
			: [line]
	);
	const pct = (v: number) => `${Math.round(v * 100)} %`;
</script>

<div class="panel">
	<section class="card glass settings" aria-labelledby="ano-settings">
		<h3 id="ano-settings">Settings</h3>
		<p class="hint">
			Data: {nozzleLog.length.toLocaleString('en')} nozzle temperature readings from one long print, taken
			every 5 seconds. The fault column is hidden from the model and used only to check it.
		</p>
		<ChoiceGroup
			legend="Model"
			options={modelOptions}
			bind:value={model}
			onchange={() => (changed = true)}
		/>
		<Slider
			label="Share of readings to flag"
			bind:value={contamination}
			min={0.5}
			max={5}
			step={0.5}
			format={(v) => `${v} %`}
			description="The model flags this share of readings: the ones it finds most unusual."
		/>
		<TrainBar bind:seed bind:seedInput {seedError} {busy} ontrain={train} onreset={reset} />
		{#if error}<p class="error">{error}</p>{/if}
	</section>

	<section class={['card glass results', busy && 'busy']} aria-labelledby="ano-results">
		<h3 id="ano-results">Unusual readings</h3>
		<p role="status" class="status">
			{#if result && used}
				{result.flagged.length} readings flagged. {changed
					? 'You changed the settings: press Train to update.'
					: ''}
			{:else}
				Training the first model…
			{/if}
		</p>
		<XYChart
			title="Nozzle temperature during a three-hour print"
			summary="The temperature stays near 210 °C, with a few odd readings and a steady climb near the end. Diamonds mark the readings the model flags."
			xLabel="Time (minutes)"
			yLabel="Nozzle temperature (°C)"
			{series}
			kind="line"
			yDomain={[175, 255]}
		/>
		{#if result}
			{@const right = result.flagged.length ? result.matched / result.flagged.length : 0}
			<dl class="tiles">
				<MetricTile
					name="Flagged"
					value={String(result.flagged.length)}
					meaning="Readings the model marked as unusual."
				/>
				<MetricTile
					name="Right"
					value={pct(right)}
					meaning="{result.matched} of the flagged readings were during a real fault."
				>
					{#snippet more()}
						<p>
							This is the model's precision: of the readings it flagged, the share that really were
							during a fault. A high number means few false alarms.
						</p>
						<p>
							<ReadMore
								path="models/"
								section="anomaly-detection"
								text="Read more about anomaly detection"
							/>
						</p>
					{/snippet}
				</MetricTile>
				<MetricTile
					name="Faults found"
					value={pct(result.matched / result.faults)}
					meaning="{result.matched} of the {result.faults} readings taken during a fault."
				>
					{#snippet more()}
						<p>
							This is the model's recall: of all the readings taken during a fault, the share it
							flagged. The log has {result!.faults} such readings, more than the highest setting flags,
							so this number stays low. Most of them are a slow climb that looks normal at first.
						</p>
						<p>
							<ReadMore
								path="models/"
								section="anomaly-detection"
								text="Read more about anomaly detection"
							/>
						</p>
					{/snippet}
				</MetricTile>
			</dl>
		{/if}
	</section>
</div>
