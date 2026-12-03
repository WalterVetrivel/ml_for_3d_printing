<script lang="ts">
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { cleanPrints } from '#lib/data/datasets.ts';
	import {
		fitLogistic,
		fitScaler,
		metrics,
		predictProba,
		trainTestSplit,
		transform
	} from '#lib/ml/index.ts';

	/**
	 * Predicting print failure (deck slide 29). A logistic regression learns pass or fail from print
	 * speed and nozzle temperature. Place a new print by tapping the chart or with two sliders.
	 * The threshold slider moves the boundary and updates the confusion matrix on the test prints.
	 */
	const rows = cleanPrints();
	const { train, test } = trainTestSplit(rows, 0.2, 42);
	const features = (r: (typeof rows)[number]) => [r.print_speed_mm_s, r.nozzle_temp_c];
	const label = (r: (typeof rows)[number]) => (r.result === 'Fail' ? 1 : 0);
	const scaler = fitScaler(train.map(features));
	const model = fitLogistic(transform(train.map(features), scaler), train.map(label));
	const testProba = predictProba(model, transform(test.map(features), scaler));
	const testTruth = test.map(label);

	const toPoint = (r: (typeof rows)[number]) => ({
		x: r.print_speed_mm_s,
		y: r.nozzle_temp_c,
		label: `${r.print_id}: ${r.result}`
	});
	const series = [
		{ name: 'Pass', points: train.filter((r) => r.result === 'Pass').map(toPoint), slot: 0 },
		{ name: 'Fail', points: train.filter((r) => r.result === 'Fail').map(toPoint), slot: 1 }
	];

	const id = $props.id();
	const xDomain: [number, number] = [20, 120];
	const yDomain: [number, number] = [185, 245];
	let speed = $state(95);
	let temp = $state(228);
	let threshold = $state(0.5);

	const failChance = (s: number, t: number) => predictProba(model, transform([[s, t]], scaler))[0];
	let chance = $derived(failChance(speed, temp));
	let verdict = $derived(chance >= threshold ? 'likely to fail' : 'likely to pass');
	let counts = $derived(metrics.confusion(testTruth, testProba, threshold));

	/** Temperature on the boundary at a given speed: where the chance of failing equals the threshold. */
	function boundaryTemp(s: number): number {
		const logit = Math.log(threshold / (1 - threshold));
		const zs = (s - scaler.mean[0]) / scaler.sd[0];
		const zt = (logit - model.bias - model.weights[0] * zs) / model.weights[1];
		return zt * scaler.sd[1] + scaler.mean[1];
	}

	function pick(x: number, y: number) {
		speed = Math.round(Math.min(110, Math.max(30, x)));
		temp = Math.round(Math.min(240, Math.max(190, y)));
	}

	const pct = (v: number) => `${Math.round(v * 100)} %`;
</script>

<div class="classify chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<p class="hint">Tap the chart to place a new print, or use the sliders.</p>
			<div class="sliders">
				<Slider
					label="Print speed"
					bind:value={speed}
					min={30}
					max={110}
					format={(v) => `${v} mm/s`}
				/>
				<Slider
					label="Nozzle temperature"
					bind:value={temp}
					min={190}
					max={240}
					format={(v) => `${v} °C`}
				/>
			</div>
			<p class="answer" aria-live="polite">
				A print at {speed} mm/s and {temp} °C is <strong>{verdict}</strong>. Chance of failing:
				{pct(chance)}.
			</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="Print speed and nozzle temperature of {train.length} training prints"
				summary="Fast, hot prints tend to fail. The dashed line is the boundary the model learned; prints above it are predicted to fail."
				xLabel="Print speed (mm/s)"
				yLabel="Nozzle temperature (°C)"
				{series}
				{xDomain}
				{yDomain}
				decimals={0}
				onpick={pick}
			>
				{#snippet overlay(s: Scales)}
					{@const y0 = boundaryTemp(xDomain[0])}
					{@const y1 = boundaryTemp(xDomain[1])}
					<g aria-hidden="true">
						<clipPath id="{id}-clip">
							<rect x={s.left} y={s.top} width={s.right - s.left} height={s.bottom - s.top} />
						</clipPath>
						<line
							class="boundary"
							clip-path="url(#{id}-clip)"
							x1={s.x(xDomain[0])}
							y1={s.y(y0)}
							x2={s.x(xDomain[1])}
							y2={s.y(y1)}
						/>
						<g class="new-print" class:fail={chance >= threshold}>
							<circle cx={s.x(speed)} cy={s.y(temp)} r="11" />
							<text x={s.x(speed)} y={s.y(temp)} text-anchor="middle" dominant-baseline="central">
								?
							</text>
						</g>
					</g>
				{/snippet}
			</XYChart>

			<div class="panel glass">
				<Slider
					label="Threshold"
					bind:value={threshold}
					min={0.1}
					max={0.9}
					step={0.05}
					format={pct}
					description="A print counts as a predicted failure when its chance of failing is at least this. A lower threshold catches more failures but raises more false alarms."
				/>
				<ConfusionMatrix
					caption="Results on {test.length} test prints the model did not see"
					{counts}
					positive="Fail"
					negative="Pass"
				/>
			</div>
		</div>
	</div>
</div>

<style>
	.classify {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}
	.hint {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.sliders {
		display: grid;
		gap: var(--space-4);
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	.answer strong {
		font-family: var(--font-heading);
		color: var(--ink-strong);
	}
	.boundary {
		stroke: var(--ink-strong);
		stroke-width: 2;
		stroke-dasharray: 7 5;
	}
	.new-print circle {
		fill: var(--surface);
		stroke: var(--data-1);
		stroke-width: 3;
	}
	.new-print.fail circle {
		stroke: var(--data-2);
		stroke-dasharray: 4 2;
	}
	.new-print text {
		fill: var(--ink-strong);
		font-size: 14px;
		font-weight: 800;
	}
</style>
