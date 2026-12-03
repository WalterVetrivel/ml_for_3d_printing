<script lang="ts" generics="Row extends Record<string, string | number | null>">
	/**
	 * A table of rows with a caption. Wide tables scroll sideways inside a focusable region,
	 * so keyboard users can scroll it too. Empty cells show a visible "empty" marker.
	 */
	type Column = { key: Extract<keyof Row, string>; label: string; numeric?: boolean };
	type Props = {
		caption: string;
		columns: Column[];
		rows: Row[];
		highlight?: (row: Row) => boolean;
	};
	let { caption, columns, rows, highlight }: Props = $props();
	const id = $props.id();
</script>

<!-- Focusable so keyboard users can scroll it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="table-wrap glass" role="region" aria-labelledby="{id}-caption" tabindex="0">
	<table>
		<caption id="{id}-caption">{caption}</caption>
		<thead>
			<tr>
				{#each columns as col (col.key)}
					<th scope="col" class:numeric={col.numeric}>{col.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, i (i)}
				<tr class:highlight={highlight?.(row)}>
					{#each columns as col (col.key)}
						{@const value = row[col.key]}
						<td class:numeric={col.numeric}>
							{#if value === null || value === ''}
								<span class="empty">empty</span>
							{:else}
								{value}
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.table-wrap {
		overflow-x: auto;
		max-inline-size: 100%;
	}
	table {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: var(--step--1);
	}
	caption {
		padding: var(--space-3) var(--space-4);
		text-align: start;
		font-weight: 800;
		color: var(--ink-strong);
	}
	th,
	td {
		padding: var(--space-2) var(--space-4);
		text-align: start;
		border-block-start: 1px solid var(--line);
		white-space: nowrap;
	}
	th {
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
		background: var(--primary-soft);
	}
	.numeric {
		text-align: end;
		font-variant-numeric: tabular-nums;
	}
	tbody tr {
		transition: background-color var(--dur-fast) var(--ease);
	}
	tbody tr:hover {
		background: var(--primary-soft);
	}
	.highlight {
		background: var(--accent-soft);
		box-shadow: inset 3px 0 0 var(--accent);
	}
	.empty {
		padding: 0 var(--space-1);
		border: 1px dashed var(--danger);
		border-radius: var(--radius-small);
		color: var(--danger);
		font-style: italic;
	}
</style>
