<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import { formatNumber, linear, niceDomain, ticks } from './scale.ts';
	import type { Bar } from './types.ts';

	/** Horizontal bars for comparing a few labelled amounts. Each bar is labelled with its value. */
	type Props = {
		title: string;
		summary: string;
		valueLabel: string;
		bars: Bar[];
		decimals?: number;
		/** Bars to draw in the second series colour, for example the one being discussed. */
		highlight?: string[];
	};
	let { title, summary, valueLabel, bars, decimals = 1, highlight = [] }: Props = $props();

	const width = 640;
	const barHeight = 28;
	const gap = 12;
	const m = { top: 8, right: 64, bottom: 40, left: 150 };

	let height = $derived(m.top + m.bottom + bars.length * (barHeight + gap) - gap);
	let domain = $derived(
		niceDomain(
			bars.map((b) => b.value),
			5,
			true
		)
	);
	let x = $derived(linear(domain, [m.left, width - m.right]));
	let xTicks = $derived(ticks(domain, 5));
	let tooltip = $state<{ text: string; x: number; y: number } | null>(null);
	let svg: SVGSVGElement;

	function show(text: string, px: number, py: number) {
		const scale = svg.getBoundingClientRect().width / width;
		tooltip = { text, x: px * scale, y: py * scale };
	}

	/** A bar with a 4px rounded end away from the baseline. */
	function barPath(x0: number, x1: number, top: number): string {
		const r = Math.min(4, Math.abs(x1 - x0));
		return `M${x0},${top}H${x1 - r}Q${x1},${top} ${x1},${top + r}V${top + barHeight - r}Q${x1},${top + barHeight} ${x1 - r},${top + barHeight}H${x0}Z`;
	}
</script>

<ChartFrame {title} {summary} {tooltip}>
	{#snippet plot()}
		<svg
			bind:this={svg}
			viewBox="0 0 {width} {height}"
			role="img"
			aria-label="{title}. {summary}"
			onpointerleave={() => (tooltip = null)}
		>
			<g aria-hidden="true">
				{#each xTicks as t (t)}
					<line class="grid" x1={x(t)} x2={x(t)} y1={m.top} y2={height - m.bottom} />
					<text class="tick" x={x(t)} y={height - m.bottom + 20} text-anchor="middle">
						{formatNumber(t)}
					</text>
				{/each}
				<text
					class="axis-label"
					x={(m.left + width - m.right) / 2}
					y={height - 4}
					text-anchor="middle"
				>
					{valueLabel}
				</text>
			</g>
			{#each bars as bar, i (bar.label)}
				{@const top = m.top + i * (barHeight + gap)}
				{@const end = x(bar.value)}
				<g class={['bar', highlight.includes(bar.label) && 'highlight']}>
					<text
						class="name"
						x={m.left - 10}
						y={top + barHeight / 2}
						text-anchor="end"
						dominant-baseline="middle"
					>
						{bar.label}
					</text>
					<path d={barPath(x(0), end, top)} />
					<text class="value" x={end + 6} y={top + barHeight / 2} dominant-baseline="middle">
						{formatNumber(bar.value, decimals)}
					</text>
					<rect
						role="presentation"
						class="hit"
						x={m.left}
						y={top - gap / 2}
						width={width - m.left - m.right}
						height={barHeight + gap}
						onpointerenter={() =>
							show(`${bar.label}\n${valueLabel}: ${formatNumber(bar.value, decimals)}`, end, top)}
					/>
				</g>
			{/each}
			<line
				class="baseline"
				x1={x(0)}
				x2={x(0)}
				y1={m.top}
				y2={height - m.bottom}
				aria-hidden="true"
			/>
		</svg>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr><th scope="col">Item</th><th scope="col">{valueLabel}</th></tr>
			</thead>
			<tbody>
				{#each bars as bar (bar.label)}
					<tr><td>{bar.label}</td><td>{formatNumber(bar.value, decimals)}</td></tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</ChartFrame>

<style>
	svg {
		inline-size: 100%;
		block-size: auto;
		overflow: visible;
	}
	.grid {
		stroke: var(--data-grid);
	}
	.baseline {
		stroke: var(--control-border);
	}
	.tick {
		fill: var(--muted);
		font-size: 13px;
	}
	.axis-label {
		fill: var(--ink);
		font-size: 14px;
		font-weight: 700;
	}
	.name {
		fill: var(--ink);
		font-size: 14px;
	}
	.value {
		fill: var(--ink-strong);
		font-size: 13px;
		font-weight: 700;
	}
	.bar path {
		fill: var(--data-1);
		transition: opacity var(--dur-fast) var(--ease);
	}
	.bar.highlight path {
		fill: var(--data-2);
	}
	.hit {
		fill: transparent;
	}
	.bar:hover path {
		opacity: 0.85;
	}
	@media (forced-colors: active) {
		.bar path {
			fill: CanvasText;
		}
	}
</style>
