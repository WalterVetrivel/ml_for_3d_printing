<script lang="ts">
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { cleanPrints } from '#lib/data/datasets.ts';
	import { fitLinear, metrics } from '#lib/ml/index.ts';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';

	/**
	 * "Fit it yourself": infill against strength for the simulated prints (Lab 2). Two sliders set
	 * the line; the average miss (MAE) updates as they move. "Let the model fit" moves the line to
	 * the least-squares fit. A third slider picks an infill and reads off the predicted strength.
	 */
	const rows = cleanPrints();
	const xs = rows.map((r) => r.infill_pct);
	const ys = rows.map((r) => r.strength_mpa);
	const points = rows.map((r) => ({ x: r.infill_pct, y: r.strength_mpa, label: r.print_id }));
	const best = fitLinear(
		xs.map((x) => [x]),
		ys
	);
	const bestSlope = best.weights[0];
	const bestIntercept = best.bias;
	const bestMae = metrics.mae(
		ys,
		xs.map((x) => bestIntercept + bestSlope * x)
	);

	let slope = $state(0.1);
	let intercept = $state(30);
	let infill = $state(60);
	let fitted = $state(false);
	let status = $state('');

	let mae = $derived(
		metrics.mae(
			ys,
			xs.map((x) => intercept + slope * x)
		)
	);
	let predicted = $derived(intercept + slope * infill);
	const fmt = (v: number, d = 1) => v.toFixed(d);

	let frame: number | undefined;
	function letModelFit() {
		cancelAnimationFrame(frame ?? 0);
		const target = {
			slope: Math.round(bestSlope * 100) / 100,
			intercept: Math.round(bestIntercept * 2) / 2
		};
		const done = () => {
			slope = target.slope;
			intercept = target.intercept;
			fitted = true;
			status = `The model's line: strength ≈ ${fmt(bestIntercept)} + ${fmt(bestSlope, 2)} × infill. Average miss ${fmt(bestMae)} MPa.`;
		};
		if (!motionAllowed()) return done();
		// Glide the sliders to the best line over half a second.
		const start = { slope, intercept };
		const t0 = performance.now();
		const tick = (now: number) => {
			const t = Math.min(1, (now - t0) / 500);
			const e = 1 - (1 - t) ** 3;
			slope = start.slope + (target.slope - start.slope) * e;
			intercept = start.intercept + (target.intercept - start.intercept) * e;
			if (t < 1) frame = requestAnimationFrame(tick);
			else done();
		};
		frame = requestAnimationFrame(tick);
	}

	$effect(() => () => cancelAnimationFrame(frame ?? 0));

	function userMoved() {
		fitted = false;
	}
</script>

<div class="fit-line chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<div class="sliders">
				<div oninput={userMoved}>
					<Slider
						label="Slope"
						bind:value={slope}
						min={0}
						max={0.6}
						step={0.01}
						format={(v: number) => v.toFixed(2)}
						description="How much strength rises for each extra 1 % of infill."
					/>
				</div>
				<div oninput={userMoved}>
					<Slider
						label="Starting point"
						bind:value={intercept}
						min={0}
						max={45}
						step={0.5}
						format={(v: number) => `${v.toFixed(1)} MPa`}
						description="The strength the line gives at 0 % infill."
					/>
				</div>
			</div>
			<p class="score">
				Average miss (MAE): <strong>{fmt(mae)} MPa</strong>
				{#if !fitted}<span class="muted">(the best possible is {fmt(bestMae)} MPa)</span>{/if}
			</p>
			<button type="button" class="button button-primary" onclick={letModelFit}>
				<Sparkles aria-hidden="true" size={18} /> Let the model fit
			</button>
			<p class="visually-hidden" role="status">{status}</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="Infill and strength of {rows.length} simulated prints"
				summary="Strength tends to rise with infill, but the points are spread out. The dashed line is your line."
				xLabel="Infill (%)"
				yLabel="Strength (MPa)"
				series={[{ name: 'Prints', points }]}
				xDomain={[0, 100]}
				yDomain={[0, 60]}
				lines={[
					{
						name: fitted ? "Model's line" : 'Your line',
						from: [0, intercept],
						to: [100, intercept + slope * 100]
					}
				]}
			>
				{#snippet overlay(s: Scales)}
					<g class="prediction" aria-hidden="true">
						<line x1={s.x(infill)} x2={s.x(infill)} y1={s.bottom} y2={s.y(predicted)} />
						<line x1={s.left} x2={s.x(infill)} y1={s.y(predicted)} y2={s.y(predicted)} />
						<circle cx={s.x(infill)} cy={s.y(predicted)} r="7" />
					</g>
				{/snippet}
			</XYChart>

			<div class="panel glass">
				<Slider
					label="Predict for an infill of"
					bind:value={infill}
					min={10}
					max={90}
					step={5}
					format={(v) => `${v} %`}
				/>
				<p class="answer" aria-live="polite">
					Predicted strength at {infill} % infill: <strong>{fmt(predicted)} MPa</strong>
					{#if !fitted}<span class="muted">(using your line)</span>{/if}
				</p>
			</div>
		</div>
	</div>
</div>

<style>
	.fit-line {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
		justify-items: start;
	}
	.sliders {
		display: grid;
		gap: var(--space-4);
		inline-size: 100%;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	.score,
	.answer {
		font-size: var(--step-0);
	}
	.score strong,
	.answer strong {
		font-family: var(--font-heading);
		font-size: var(--step-1);
		color: var(--ink-strong);
	}
	.muted {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.prediction line {
		stroke: var(--accent-text);
		stroke-width: 1.5;
		stroke-dasharray: 3 3;
	}
	.prediction circle {
		fill: var(--accent);
		stroke: var(--surface);
		stroke-width: 2;
	}
</style>
