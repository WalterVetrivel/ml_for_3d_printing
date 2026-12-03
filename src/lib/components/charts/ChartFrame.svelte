<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SERIES_SHAPES } from './types.ts';

	/**
	 * Wraps a chart: title, optional legend (two or more series), the plot, a hover tooltip
	 * and a "Show the numbers" table so the data never depends on seeing the chart.
	 */
	type Props = {
		title: string;
		summary: string;
		/** Series names; `slots` gives each its colour and shape when not in order. */
		legend?: string[];
		slots?: number[];
		plot: Snippet;
		table: Snippet;
		tooltip?: { text: string; x: number; y: number } | null;
	};
	let { title, summary, legend = [], slots, plot, table, tooltip = null }: Props = $props();
	const id = $props.id();
	// The table is built the first time it is opened: a long series can have thousands of rows.
	let numbersOpen = $state(false);

	function place(el: HTMLElement) {
		$effect(() => {
			if (!tooltip) return;
			el.style.setProperty('--tip-x', `${tooltip.x}px`);
			el.style.setProperty('--tip-y', `${tooltip.y}px`);
		});
	}
</script>

<figure class="chart glass" aria-labelledby="{id}-title">
	<figcaption>
		<p id="{id}-title" class="title">{title}</p>
		<p class="summary">{summary}</p>
	</figcaption>
	{#if legend.length > 1}
		<ul class="legend" aria-label="Legend">
			{#each legend as name, n (name)}
				{@const i = slots?.[n] ?? n}
				<li>
					<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
						{#if SERIES_SHAPES[i] === 'square'}
							<rect x="1.5" y="1.5" width="9" height="9" rx="1" class="s{i}" />
						{:else if SERIES_SHAPES[i] === 'triangle'}
							<path d="M6 1 11 10.5H1Z" class="s{i}" />
						{:else if SERIES_SHAPES[i] === 'diamond'}
							<path d="M6 .5 11.5 6 6 11.5 .5 6Z" class="s{i}" />
						{:else}
							<circle cx="6" cy="6" r="5" class="s{i}" />
						{/if}
					</svg>
					{name}
				</li>
			{/each}
		</ul>
	{/if}
	<div class="plot" {@attach place}>
		{@render plot()}
		{#if tooltip}
			<div class="chart-tip" aria-hidden="true">{tooltip.text}</div>
		{/if}
	</div>
	<details class="numbers" ontoggle={(e) => (numbersOpen ||= e.currentTarget.open)}>
		<summary>Show the numbers</summary>
		<!-- Focusable so keyboard users can scroll it. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="table-scroll" role="region" aria-label="{title}: numbers" tabindex="0">
			{#if numbersOpen}{@render table()}{/if}
		</div>
	</details>
</figure>

<style>
	.chart {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: var(--space-4) var(--space-5);
	}
	.title {
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
	}
	.summary {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--step--1);
		color: var(--ink);
	}
	.legend li {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}
	.s0 {
		fill: var(--data-1);
	}
	.s1 {
		fill: var(--data-2);
	}
	.s2 {
		fill: var(--data-3);
	}
	.s3 {
		fill: var(--data-4);
	}
	.plot {
		position: relative;
	}
	.chart-tip {
		position: absolute;
		inset-inline-start: var(--tip-x, 0);
		inset-block-start: var(--tip-y, 0);
		translate: -50% calc(-100% - 10px);
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--line);
		border-radius: var(--radius-small);
		background: var(--glass-solid);
		box-shadow: var(--shadow);
		color: var(--ink);
		font-size: var(--step--1);
		white-space: pre;
		pointer-events: none;
	}
	.numbers summary {
		inline-size: fit-content;
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		color: var(--primary);
		font-weight: 700;
		font-size: var(--step--1);
		cursor: pointer;
	}
	.numbers summary:hover {
		background: var(--primary-soft);
	}
	.table-scroll {
		max-block-size: 18rem;
		overflow: auto;
		margin-block-start: var(--space-2);
	}
	.table-scroll :global(table) {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: var(--step--1);
		font-variant-numeric: tabular-nums;
	}
	.table-scroll :global(:is(th, td)) {
		padding: var(--space-1) var(--space-3);
		border-block-end: 1px solid var(--line);
		text-align: end;
	}
	.table-scroll :global(:is(th, td):first-child) {
		text-align: start;
	}
	.table-scroll :global(th) {
		position: sticky;
		inset-block-start: 0;
		background: var(--glass-solid);
		color: var(--ink-strong);
	}
</style>
