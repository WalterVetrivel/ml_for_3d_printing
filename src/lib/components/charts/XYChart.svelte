<script lang="ts">
	import type { Snippet } from 'svelte';
	import ChartFrame from './ChartFrame.svelte';
	import { formatNumber, linear, niceDomain, ticks, type Domain } from './scale.ts';
	import { SERIES_SHAPES, type Scales, type Series } from './types.ts';

	/**
	 * Scatter or line chart for one or more series on one shared y axis.
	 * `lines` draws extra straight lines, such as a fitted model, on top of the points.
	 */
	type Props = {
		title: string;
		summary: string;
		xLabel: string;
		yLabel: string;
		series: Series[];
		kind?: 'scatter' | 'line';
		lines?: { name: string; from: [number, number]; to: [number, number] }[];
		xDomain?: Domain;
		yDomain?: Domain;
		decimals?: number;
		/** Extra drawing on top of the points, given the scales from data to SVG units. */
		overlay?: Snippet<[Scales]>;
		/** Drawing under the grid and points, such as shaded decision regions. */
		underlay?: Snippet<[Scales]>;
		/** Called with data coordinates when the plot is clicked or tapped. */
		onpick?: (x: number, y: number) => void;
	};
	let {
		title,
		summary,
		xLabel,
		yLabel,
		series,
		kind = 'scatter',
		lines = [],
		xDomain,
		yDomain,
		decimals = 1,
		overlay,
		underlay,
		onpick
	}: Props = $props();

	const width = 640;
	const height = 360;
	const m = { top: 16, right: 20, bottom: 52, left: 60 };

	let allX = $derived(series.flatMap((s) => s.points.map((p) => p.x)));
	let allY = $derived(series.flatMap((s) => s.points.map((p) => p.y)));
	let xd = $derived(xDomain ?? niceDomain(allX));
	let yd = $derived(yDomain ?? niceDomain(allY));
	let x = $derived(linear(xd, [m.left, width - m.right]));
	let y = $derived(linear(yd, [height - m.bottom, m.top]));
	let xTicks = $derived(ticks(xd, 6));
	let yTicks = $derived(ticks(yd, 5));

	let scales = $derived<Scales>({
		x,
		y,
		left: m.left,
		right: width - m.right,
		top: m.top,
		bottom: height - m.bottom
	});

	/** Turns a click into data coordinates; clicks outside the plot area are ignored. */
	function pick(event: MouseEvent) {
		if (!onpick) return;
		const ctm = svg.getScreenCTM();
		if (!ctm) return;
		const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
		if (pt.x < scales.left || pt.x > scales.right || pt.y < scales.top || pt.y > scales.bottom)
			return;
		const xv = xd[0] + ((pt.x - scales.left) / (scales.right - scales.left)) * (xd[1] - xd[0]);
		const yv = yd[0] + ((scales.bottom - pt.y) / (scales.bottom - scales.top)) * (yd[1] - yd[0]);
		onpick(xv, yv);
	}

	let tooltip = $state<{ text: string; x: number; y: number } | null>(null);
	let svg: SVGSVGElement;

	function show(text: string, px: number, py: number) {
		const scale = svg.getBoundingClientRect().width / width;
		tooltip = { text, x: px * scale, y: py * scale };
	}

	function path(points: { x: number; y: number }[]) {
		return [...points]
			.sort((a, b) => a.x - b.x)
			.map((p, i) => `${i ? 'L' : 'M'}${x(p.x).toFixed(1)},${y(p.y).toFixed(1)}`)
			.join('');
	}

	function marker(shape: string, cx: number, cy: number): string {
		if (shape === 'square') return `M${cx - 4},${cy - 4}h8v8h-8Z`;
		if (shape === 'triangle') return `M${cx},${cy - 5}L${cx + 5},${cy + 4}H${cx - 5}Z`;
		if (shape === 'diamond')
			return `M${cx},${cy - 5.5}L${cx + 5.5},${cy}L${cx},${cy + 5.5}L${cx - 5.5},${cy}Z`;
		return `M${cx - 4},${cy}a4,4 0 1,0 8,0a4,4 0 1,0 -8,0`;
	}
</script>

<ChartFrame
	{title}
	{summary}
	legend={series.map((s) => s.name)}
	slots={series.map((s, i) => s.slot ?? i)}
	{tooltip}
>
	{#snippet plot()}
		<!-- Clicking the plot is a pointer shortcut. Charts that use onpick also offer sliders. -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
		<svg
			bind:this={svg}
			viewBox="0 0 {width} {height}"
			role="img"
			aria-label="{title}. {summary}"
			class:pickable={!!onpick}
			onpointerleave={() => (tooltip = null)}
			onclick={pick}
		>
			{#if underlay}
				{@render underlay(scales)}
			{/if}
			<g class="grid" aria-hidden="true">
				{#each yTicks as t (t)}
					<line x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} />
					<text class="tick" x={m.left - 8} y={y(t)} text-anchor="end" dominant-baseline="middle">
						{formatNumber(t)}
					</text>
				{/each}
				{#each xTicks as t (t)}
					<text class="tick" x={x(t)} y={height - m.bottom + 20} text-anchor="middle">
						{formatNumber(t)}
					</text>
				{/each}
				<line
					class="axis"
					x1={m.left}
					x2={width - m.right}
					y1={height - m.bottom}
					y2={height - m.bottom}
				/>
				<text
					class="axis-label"
					x={(m.left + width - m.right) / 2}
					y={height - 10}
					text-anchor="middle"
				>
					{xLabel}
				</text>
				<text
					class="axis-label"
					transform="translate(16 {(m.top + height - m.bottom) / 2}) rotate(-90)"
					text-anchor="middle"
				>
					{yLabel}
				</text>
			</g>

			{#each series as s, n (s.name)}
				{@const i = s.slot ?? n}
				{@const draw = s.draw ?? (kind === 'line' ? 'both' : 'points')}
				<g class="series s{i}">
					{#if draw !== 'points'}
						<path class="line" d={path(s.points)} />
					{/if}
					{#each draw === 'line' ? [] : s.points as p, j (j)}
						{@const cx = x(p.x)}
						{@const cy = y(p.y)}
						<path class="mark" d={marker(SERIES_SHAPES[i] ?? 'circle', cx, cy)} />
						<!-- Larger invisible target for hover. -->
						<circle
							role="presentation"
							class="hit"
							{cx}
							{cy}
							r="10"
							onpointerenter={() =>
								show(
									`${p.label ? p.label + '\n' : ''}${xLabel}: ${formatNumber(p.x, decimals)}\n${yLabel}: ${formatNumber(p.y, decimals)}`,
									cx,
									cy
								)}
						/>
					{/each}
				</g>
			{/each}

			{#if overlay}
				{@render overlay(scales)}
			{/if}

			{#each lines as l (l.name)}
				<g class="fit">
					<line x1={x(l.from[0])} y1={y(l.from[1])} x2={x(l.to[0])} y2={y(l.to[1])} />
					<text x={x(l.to[0]) - 4} y={y(l.to[1]) - 8} text-anchor="end">{l.name}</text>
				</g>
			{/each}
		</svg>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					{#if series.length > 1}<th scope="col">Series</th>{/if}
					<th scope="col">{xLabel}</th>
					<th scope="col">{yLabel}</th>
				</tr>
			</thead>
			<tbody>
				{#each series as s (s.name)}
					{#each s.points as p, j (j)}
						<tr>
							{#if series.length > 1}<td>{s.name}</td>{/if}
							<td>{formatNumber(p.x, decimals)}</td>
							<td>{formatNumber(p.y, decimals)}</td>
						</tr>
					{/each}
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
	.grid line {
		stroke: var(--data-grid);
		stroke-width: 1;
	}
	.grid .axis {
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
	.pickable {
		cursor: crosshair;
	}
	.line {
		fill: none;
		stroke: var(--c);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	/* A ring in the surface colour keeps overlapping points apart. */
	.mark {
		fill: var(--c);
		stroke: var(--surface);
		stroke-width: 1.5;
		transition: scale var(--dur-fast) var(--ease);
		transform-box: fill-box;
		transform-origin: center;
	}
	.hit {
		fill: transparent;
	}
	.hit:hover {
		fill: light-dark(rgb(22 36 92 / 0.08), rgb(255 255 255 / 0.1));
	}
	.fit line {
		stroke: var(--ink-strong);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	.fit text {
		fill: var(--ink-strong);
		font-size: 13px;
		font-weight: 700;
	}
	@media (forced-colors: active) {
		.mark,
		.line {
			fill: CanvasText;
			stroke: Canvas;
		}
		.line {
			fill: none;
			stroke: CanvasText;
		}
	}
</style>
