<script lang="ts">
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { createRng, fitPoly, metrics, predictPoly } from '#lib/ml/index.ts';

	/**
	 * Underfitting and overfitting (deck slide 17). One noisy dataset; a flexibility slider sets the
	 * polynomial degree from 1 to 12. Training error keeps falling, but test error rises again once
	 * the curve starts to follow the noise.
	 */
	const random = createRng(11);
	const truth = (x: number) => 20 + 12 * Math.sin(x / 1.6) + 1.2 * x;
	// Box–Muller noise with a fixed seed, so the page always shows the same points.
	const noise = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()) * 3;
	const all = Array.from({ length: 36 }, () => {
		const x = random() * 10;
		return { x, y: truth(x) + noise() };
	});
	const train = all.slice(0, 24);
	const test = all.slice(24);

	let degree = $state(1);
	let model = $derived(
		fitPoly(
			train.map((p) => p.x),
			train.map((p) => p.y),
			degree
		)
	);
	const rmseOf = (pts: typeof all, m: ReturnType<typeof fitPoly>) =>
		metrics.rmse(
			pts.map((p) => p.y),
			predictPoly(
				m,
				pts.map((p) => p.x)
			)
		);
	let trainError = $derived(rmseOf(train, model));
	let testError = $derived(rmseOf(test, model));

	// The degree with the lowest test error sets what "good" means for this data.
	const testErrors = Array.from({ length: 12 }, (_, d) =>
		rmseOf(
			test,
			fitPoly(
				train.map((p) => p.x),
				train.map((p) => p.y),
				d + 1
			)
		)
	);
	const bestTest = Math.min(...testErrors);
	const bestDegree = testErrors.indexOf(bestTest) + 1;

	let verdict = $derived(
		testError <= bestTest * 1.25 ? 'Good fit' : degree < bestDegree ? 'Underfitting' : 'Overfitting'
	);
	let explain = $derived(
		{
			'Good fit': 'The curve follows the trend and ignores the noise. It does well on new points.',
			Underfitting: 'Too simple: the curve misses the pattern. It does badly on both sets.',
			Overfitting:
				'Too flexible: the curve bends to pass near every training point, so it does badly on new points.'
		}[verdict]
	);

	const id = $props.id();
	const yDomain: [number, number] = [0, 50];
	let curve = $derived.by(() => {
		const xs = Array.from({ length: 161 }, (_, i) => (i / 160) * 10);
		return predictPoly(model, xs).map((y, i) => ({ x: xs[i], y }));
	});
	const maxBar = 12;
	const bar = (v: number) => `${Math.min(100, (v / maxBar) * 100)}%`;
	function setBar(value: () => number) {
		return (el: HTMLElement) => {
			$effect(() => el.style.setProperty('--size', bar(value())));
		};
	}
</script>

<div class="fit-degree chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<Slider
				label="Model flexibility (polynomial degree)"
				bind:value={degree}
				min={1}
				max={12}
				description="1 is a straight line. Higher numbers let the curve bend more."
			/>
			<div class="result" aria-live="polite">
				<p class="verdict"><strong>{verdict}.</strong> {explain}</p>
				<dl class="errors">
					<div>
						<dt>Training error (RMSE)</dt>
						<dd>
							<span class="bar train" {@attach setBar(() => trainError)}></span>
							{trainError.toFixed(2)}
						</dd>
					</div>
					<div>
						<dt>Test error (RMSE)</dt>
						<dd>
							<span class="bar test" {@attach setBar(() => testError)}></span>
							{testError.toFixed(2)}
						</dd>
					</div>
				</dl>
			</div>
			<p class="note">Warning sign: a training error much lower than the test error.</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="A noisy pattern: {train.length} training points and {test.length} test points"
				summary="The curve is the model. Move the slider to make it more flexible."
				xLabel="Input"
				yLabel="Output"
				series={[
					{ name: 'Training points', points: train, slot: 0 },
					{ name: 'Test points', points: test, slot: 1 }
				]}
				xDomain={[0, 10]}
				{yDomain}
			>
				{#snippet overlay(s: Scales)}
					{@const d = curve
						.map(
							(p, i) =>
								`${i ? 'L' : 'M'}${s.x(p.x).toFixed(1)},${s.y(Math.max(yDomain[0] - 5, Math.min(yDomain[1] + 5, p.y))).toFixed(1)}`
						)
						.join('')}
					<clipPath id="{id}-clip">
						<rect x={s.left} y={s.top} width={s.right - s.left} height={s.bottom - s.top} />
					</clipPath>
					<path class="curve" {d} clip-path="url(#{id}-clip)" aria-hidden="true" />
				{/snippet}
			</XYChart>
		</div>
	</div>
</div>

<style>
	.fit-degree {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}
	.result {
		display: grid;
		gap: var(--space-3);
	}
	.verdict strong {
		font-family: var(--font-heading);
		color: var(--ink-strong);
	}
	.errors {
		display: grid;
		gap: var(--space-2);
		margin: 0;
	}
	.errors div {
		display: grid;
		grid-template-columns: minmax(0, 11rem) 1fr;
		align-items: center;
		gap: var(--space-3);
	}
	.errors dt {
		font-weight: 700;
		font-size: var(--step--1);
	}
	.errors dd {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
		font-variant-numeric: tabular-nums;
		font-weight: 700;
		color: var(--ink-strong);
	}
	.bar {
		block-size: 0.75rem;
		inline-size: calc(var(--size, 0%) * 0.7);
		border-radius: 0 4px 4px 0;
		transition: inline-size var(--dur) var(--ease);
	}
	.bar.train {
		background: var(--data-1);
	}
	.bar.test {
		background: var(--data-2);
	}
	.curve {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 2.5;
	}
	.note {
		color: var(--muted);
		font-size: var(--step--1);
	}
</style>
