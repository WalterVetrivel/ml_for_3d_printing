<script lang="ts">
	import Tabs from '#lib/components/ui/Tabs.svelte';

	/**
	 * Feature and label picker (deck slides 10 and 27). Pressing a column header cycles its role:
	 * feature, label, not used. A sentence below says which kind of task that makes.
	 */
	type Role = 'feature' | 'label' | 'unused';
	type Column = { key: string; label: string; kind: 'number' | 'category'; role: Role };
	type Dataset = {
		id: string;
		label: string;
		caption: string;
		idLabel: string;
		columns: Column[];
		rows: (string | number)[][];
		/** What the model would predict, by column key, in plain words. */
		goal: Record<string, string>;
	};

	const datasets: Dataset[] = [
		{
			id: 'house',
			label: 'House prices',
			caption: 'Houses (illustrative data)',
			idLabel: 'House',
			columns: [
				{ key: 'area', label: 'Area (sq ft)', kind: 'number', role: 'feature' },
				{ key: 'bedrooms', label: 'Bedrooms', kind: 'number', role: 'feature' },
				{ key: 'age', label: 'Age (years)', kind: 'number', role: 'feature' },
				{ key: 'city', label: 'To city (km)', kind: 'number', role: 'feature' },
				{ key: 'price', label: 'Price (₹ lakh)', kind: 'number', role: 'label' }
			],
			rows: [
				['H1', '1,200', 2, 10, 8, 62],
				['H2', '1,800', 3, 5, 12, 88],
				['H3', '900', 2, 20, 4, 48],
				['H4', '2,400', 4, 2, 15, 118],
				['H5', '1,500', 3, 12, 6, 74]
			],
			goal: {
				area: 'the area of a house',
				bedrooms: 'the number of bedrooms',
				age: 'the age of a house',
				city: 'the distance to the city',
				price: 'the price of a house'
			}
		},
		{
			id: 'prints',
			label: '3D prints',
			caption: 'Prints (dummy data, like the Lab 1 log)',
			idLabel: 'Print',
			columns: [
				{ key: 'layer', label: 'Layer (mm)', kind: 'number', role: 'feature' },
				{ key: 'nozzle', label: 'Nozzle (°C)', kind: 'number', role: 'feature' },
				{ key: 'speed', label: 'Speed (mm/s)', kind: 'number', role: 'feature' },
				{ key: 'infill', label: 'Infill (%)', kind: 'number', role: 'feature' },
				{ key: 'bed', label: 'Bed (°C)', kind: 'number', role: 'feature' },
				{ key: 'strength', label: 'Strength (MPa)', kind: 'number', role: 'label' },
				{ key: 'roughness', label: 'Roughness (µm)', kind: 'number', role: 'unused' },
				{ key: 'result', label: 'Result', kind: 'category', role: 'unused' }
			],
			rows: [
				['P1', '0.20', 205, 50, 20, 60, 32.5, 8.1, 'Pass'],
				['P2', '0.30', 215, 90, 15, 60, 27.8, 14.6, 'Fail'],
				['P3', '0.10', 200, 40, 50, 55, 41.2, 4.3, 'Pass'],
				['P4', '0.25', 230, 100, 30, 65, 29.4, 12.9, 'Fail'],
				['P5', '0.15', 210, 60, 80, 60, 46.8, 6.0, 'Pass'],
				['P6', '0.20', 195, 45, 40, 50, 36.9, 7.5, 'Pass']
			],
			goal: {
				layer: 'the layer height',
				nozzle: 'the nozzle temperature',
				speed: 'the print speed',
				infill: 'the infill',
				bed: 'the bed temperature',
				strength: 'the strength of a part',
				roughness: 'the surface roughness',
				result: 'whether a print passes or fails'
			}
		}
	];

	let tables = $state(datasets.map((d) => ({ ...d, columns: d.columns.map((c) => ({ ...c })) })));
	let selected = $state('house');
	const roleNames: Record<Role, string> = {
		feature: 'Feature',
		label: 'Label',
		unused: 'Not used'
	};
	const next: Record<Role, Role> = { feature: 'label', label: 'unused', unused: 'feature' };

	function cycle(data: Dataset, column: Column) {
		const role = next[column.role];
		// Only one label at a time: the old label stops being used.
		if (role === 'label') {
			for (const c of data.columns) if (c.role === 'label') c.role = 'unused';
		}
		column.role = role;
	}

	function verdict(data: Dataset): { task: string; text: string } {
		const features = data.columns.filter((c) => c.role === 'feature');
		const label = data.columns.find((c) => c.role === 'label');
		const names = features.map((c) => c.label.replace(/ \(.*\)$/, '').toLowerCase());
		const list =
			names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
		if (features.length === 0) {
			return {
				task: 'No task yet',
				text: 'Choose at least one feature for the model to learn from.'
			};
		}
		if (!label) {
			return {
				task: 'Clustering',
				text: `With no label, the model can only group similar rows by ${list}. This is unsupervised learning.`
			};
		}
		if (label.kind === 'number') {
			return {
				task: 'Regression',
				text: `The label is a number, so the model predicts ${data.goal[label.key]} from ${list}.`
			};
		}
		return {
			task: 'Classification',
			text: `The label is a category, so the model predicts ${data.goal[label.key]} from ${list}.`
		};
	}
</script>

<div class="picker">
	<Tabs label="Example table" tabs={tables} bind:selected>
		{#snippet panel(data: Dataset)}
			{@const result = verdict(data)}
			<p class="hint">Press a column name to change its role: feature, label or not used.</p>
			<!-- Focusable so keyboard users can scroll the table sideways. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="table-wrap glass" role="region" aria-label={data.caption} tabindex="0">
				<table>
					<caption>{data.caption}</caption>
					<thead>
						<tr>
							<th scope="col">{data.idLabel}</th>
							{#each data.columns as column (column.key)}
								<th scope="col" class="role-{column.role}">
									<button type="button" class="column" onclick={() => cycle(data, column)}>
										<span class="name">{column.label}</span>
										<span class="role">{roleNames[column.role]}</span>
									</button>
								</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each data.rows as row (row[0])}
							<tr>
								<th scope="row">{row[0]}</th>
								{#each data.columns as column, i (column.key)}
									<td class="role-{column.role}">{row[i + 1]}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<div class="verdict" role="status">
				<p><strong>{result.task}.</strong> {result.text}</p>
			</div>
		{/snippet}
	</Tabs>
</div>

<style>
	.picker {
		display: grid;
		gap: var(--space-3);
	}
	.hint {
		margin-block-end: var(--space-3);
	}
	.table-wrap {
		overflow-x: auto;
		max-inline-size: 100%;
	}
	table {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: var(--step--1);
		font-variant-numeric: tabular-nums;
	}
	caption {
		padding: var(--space-3) var(--space-4);
		text-align: start;
		font-weight: 800;
		color: var(--ink-strong);
	}
	th,
	td {
		padding: var(--space-2) var(--space-3);
		border-block-start: 1px solid var(--line);
		text-align: end;
		white-space: nowrap;
	}
	th:first-child {
		text-align: start;
	}
	thead th {
		padding: var(--space-1);
		vertical-align: bottom;
	}
	thead th:first-child {
		padding-inline: var(--space-3);
	}
	.column {
		display: grid;
		justify-items: end;
		gap: 0.125rem;
		inline-size: 100%;
		min-block-size: 2.75rem;
		padding: var(--space-2);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-small);
		background: var(--surface);
		font: inherit;
		color: var(--ink-strong);
		cursor: pointer;
		transition:
			background-color var(--dur-fast) var(--ease),
			translate var(--dur-fast) var(--ease);
	}
	.column:hover {
		translate: 0 var(--lift);
	}
	.column:active {
		scale: var(--press);
	}
	.name {
		font-family: var(--font-heading);
		font-weight: 600;
	}
	.role {
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	/* Role is written in the header; tints only repeat it. */
	td.role-feature {
		background: var(--primary-soft);
	}
	td.role-label {
		background: var(--accent-soft);
	}
	td.role-unused {
		color: var(--muted);
	}
	th.role-feature .column {
		border-color: var(--primary);
		background: var(--primary-soft);
	}
	th.role-label .column {
		border: 2px solid var(--accent-text);
		background: var(--accent-soft);
	}
	.verdict {
		margin-block-start: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius);
		background: var(--glass);
		border: 1px solid var(--glass-border);
	}
</style>
