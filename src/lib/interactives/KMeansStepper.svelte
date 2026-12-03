<script lang="ts">
	import StepForward from '@lucide/svelte/icons/step-forward';
	import Play from '@lucide/svelte/icons/play';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import type { Scales } from '#lib/components/charts/types.ts';
	import Slider from '#lib/components/ui/Slider.svelte';
	import { printJobs } from '#lib/data/datasets.ts';
	import { kMeans, standardise } from '#lib/ml/index.ts';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';

	/**
	 * K-means one step at a time (Lab 3): print jobs by layer height and speed. Step alternates
	 * "each job joins its nearest centre" and "each centre moves to the middle of its group" until
	 * nothing changes. k goes from 2 to 4: four colours and shapes stay easy to tell apart.
	 */
	const raw = printJobs.map((j) => [j.layer_height_mm, j.print_speed_mm_s]);
	const scaled = standardise(raw);
	const toRaw = (c: number[]) => c.map((v, f) => v * scaled.sd[f] + scaled.mean[f]);

	let k = $state(3);
	let result = $derived(kMeans(scaled.X, { k, seed: 4 }));
	/** -1: only the starting centres are shown. */
	let step = $state(-1);
	let message = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	let current = $derived(step >= 0 ? result.steps[step] : null);
	let centres = $derived((current ?? result.steps[0]).centres.map(toRaw));
	let settled = $derived(step === result.steps.length - 1);

	/** Group names by layer height, finest first. */
	let names = $derived.by(() => {
		const order = centres.map((c, j) => ({ j, layer: c[0] })).sort((a, b) => a.layer - b.layer);
		const words =
			k === 3 ? ['Fine detail', 'Standard', 'Draft'] : order.map((_, n) => `Group ${n + 1}`);
		const out: string[] = [];
		order.forEach((o, n) => (out[o.j] = words[n]));
		return out;
	});

	let series = $derived.by(() => {
		if (!current) {
			return [
				{
					name: 'Not grouped yet',
					points: raw.map(([x, y], i) => ({ x, y, label: printJobs[i].job_id })),
					slot: 0
				}
			];
		}
		return centres.map((_, j) => ({
			name: settled ? names[j] : `Group ${j + 1}`,
			slot: j,
			points: raw
				.map(([x, y], i) => ({ x, y, label: printJobs[i].job_id, group: current.labels[i] }))
				.filter((p) => p.group === j)
		}));
	});

	function describe(n: number): string {
		if (n === result.steps.length - 1) {
			return `Settled after ${n + 1} steps: no job changes group any more. The groups are ${names.join(', ')}.`;
		}
		return n % 2 === 0
			? `Step ${n + 1}: each print job joins its nearest centre.`
			: `Step ${n + 1}: each centre moves to the middle of its group.`;
	}

	function next() {
		if (settled) return;
		step++;
		message = describe(step);
	}

	function run() {
		clearTimeout(timer);
		if (!motionAllowed()) {
			step = result.steps.length - 1;
			message = describe(step);
			return;
		}
		const tick = () => {
			next();
			if (!settled) timer = setTimeout(tick, 600);
		};
		tick();
	}

	function reset() {
		clearTimeout(timer);
		step = -1;
		message = `Back to the start: ${k} centres placed.`;
	}

	function changeK() {
		clearTimeout(timer);
		step = -1;
		message = '';
	}

	$effect(() => () => clearTimeout(timer));
</script>

<div class="kmeans chart-host">
	<div class="chart-layout">
		<div class="panel glass sticky-controls">
			<div onchange={changeK}>
				<Slider label="Number of groups (k)" bind:value={k} min={2} max={4} />
			</div>
			<div class="buttons">
				<button type="button" class="button button-primary" onclick={next} aria-disabled={settled}>
					<StepForward aria-hidden="true" size={18} /> Step
				</button>
				<button type="button" class="button button-secondary" onclick={run} aria-disabled={settled}>
					<Play aria-hidden="true" size={18} /> Run to the end
				</button>
				<button type="button" class="button button-ghost" onclick={reset}>
					<RotateCcw aria-hidden="true" size={18} /> Start again
				</button>
			</div>
			<p class="status" role="status">
				{message || `${k} centres placed. No job belongs to a group yet.`}
			</p>
		</div>
		<div class="chart-side">
			<XYChart
				title="{printJobs.length} print jobs by layer height and speed"
				summary="Crosses mark the group centres. Press Step to watch K-means find the groups."
				xLabel="Layer height (mm)"
				yLabel="Print speed (mm/s)"
				{series}
				decimals={2}
			>
				{#snippet overlay(s: Scales)}
					<g class="centres" aria-hidden="true">
						{#each centres as c, j (j)}
							<g class="centre s{j}" transform="translate({s.x(c[0])} {s.y(c[1])})">
								<path d="M-9 -9 9 9 M-9 9 9 -9" class="halo" />
								<path d="M-9 -9 9 9 M-9 9 9 -9" class="cross" />
							</g>
						{/each}
					</g>
				{/snippet}
			</XYChart>
		</div>
	</div>
</div>

<style>
	.kmeans {
		display: grid;
		gap: var(--space-4);
	}
	.panel {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.buttons :global(.button[aria-disabled='true']) {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.status {
		min-block-size: 3em;
	}
	.halo {
		stroke: var(--surface);
		stroke-width: 7;
		stroke-linecap: round;
	}
	.cross {
		stroke: var(--c);
		stroke-width: 3.5;
		stroke-linecap: round;
	}
	.s0 {
		--c: var(--data-1);
	}
	.s1 {
		--c: var(--data-2);
	}
	.s2 {
		--c: var(--data-3);
	}
	.s3 {
		--c: var(--data-4);
	}
</style>
