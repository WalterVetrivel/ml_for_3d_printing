<script lang="ts">
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';
	import Toast from '#lib/components/ui/Toast.svelte';

	/**
	 * "Clean the print log". Twelve print records with four problems: an empty
	 * row, two repeated rows, a temperature typed in °F and an impossible infill value. Each button
	 * fixes one problem. Rows that change flash first, then leave or update.
	 */
	type Row = {
		key: string;
		id: string;
		layer: number | null;
		temp: number | null;
		speed: number | null;
		infill: number | null;
		strength: number | null;
		result: 'Pass' | 'Fail' | null;
	};
	type StepId = 'empty' | 'repeats' | 'units' | 'impossible';

	// Based on the first rows of data/prints.csv, with the problems added on purpose.
	const messy: Row[] = [
		{
			key: 'a',
			id: 'P001',
			layer: 0.25,
			temp: 221,
			speed: 30,
			infill: 80,
			strength: 44.3,
			result: 'Pass'
		},
		{
			key: 'b',
			id: 'P002',
			layer: 0.19,
			temp: 444,
			speed: 33,
			infill: 50,
			strength: 37.2,
			result: 'Pass'
		},
		{
			key: 'c',
			id: 'P003',
			layer: 0.27,
			temp: 227,
			speed: 47,
			infill: 90,
			strength: 39.5,
			result: 'Pass'
		},
		{
			key: 'd',
			id: 'P004',
			layer: 0.24,
			temp: 196,
			speed: 101,
			infill: 70,
			strength: 18.6,
			result: 'Pass'
		},
		{
			key: 'e',
			id: 'P005',
			layer: null,
			temp: null,
			speed: null,
			infill: null,
			strength: null,
			result: null
		},
		{
			key: 'f',
			id: 'P006',
			layer: 0.3,
			temp: 217,
			speed: 87,
			infill: 85,
			strength: 44.7,
			result: 'Pass'
		},
		{
			key: 'g',
			id: 'P006',
			layer: 0.3,
			temp: 217,
			speed: 87,
			infill: 85,
			strength: 44.7,
			result: 'Pass'
		},
		{
			key: 'h',
			id: 'P007',
			layer: 0.25,
			temp: 206,
			speed: 63,
			infill: 50,
			strength: 35,
			result: 'Pass'
		},
		{
			key: 'i',
			id: 'P008',
			layer: 0.26,
			temp: 216,
			speed: 44,
			infill: 170,
			strength: 42.8,
			result: 'Pass'
		},
		{
			key: 'j',
			id: 'P009',
			layer: 0.13,
			temp: 239,
			speed: 60,
			infill: 30,
			strength: 21.8,
			result: 'Fail'
		},
		{
			key: 'k',
			id: 'P009',
			layer: 0.13,
			temp: 239,
			speed: 60,
			infill: 30,
			strength: 21.8,
			result: 'Fail'
		},
		{
			key: 'l',
			id: 'P011',
			layer: 0.17,
			temp: 232,
			speed: 92,
			infill: 60,
			strength: 34.5,
			result: 'Fail'
		}
	];

	const columns = [
		{ key: 'id', label: 'Print' },
		{ key: 'layer', label: 'Layer height (mm)' },
		{ key: 'temp', label: 'Nozzle temp. (°C)' },
		{ key: 'speed', label: 'Speed (mm/s)' },
		{ key: 'infill', label: 'Infill (%)' },
		{ key: 'strength', label: 'Strength (MPa)' },
		{ key: 'result', label: 'Result' }
	] as const;

	const values = (r: Row) => [r.layer, r.temp, r.speed, r.infill, r.strength, r.result];
	const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

	/** Each step: which rows it touches, and what it does to the table. */
	const steps: {
		id: StepId;
		label: string;
		find: (rows: Row[]) => string[];
		apply: (rows: Row[], keys: string[]) => Row[];
		note: (count: number) => string;
	}[] = [
		{
			id: 'empty',
			label: 'Remove empty rows',
			find: (rows) => rows.filter((r) => values(r).every((v) => v === null)).map((r) => r.key),
			apply: (rows, keys) => rows.filter((r) => !keys.includes(r.key)),
			note: (n) =>
				`Removed ${plural(n, 'empty row')}. A row with no values cannot teach the model anything.`
		},
		{
			id: 'repeats',
			label: 'Remove repeats',
			find: (rows) => {
				const seen: string[] = [];
				return rows
					.filter((r) => {
						const sig = JSON.stringify([r.id, ...values(r)]);
						if (seen.includes(sig)) return true;
						seen.push(sig);
						return false;
					})
					.map((r) => r.key);
			},
			apply: (rows, keys) => rows.filter((r) => !keys.includes(r.key)),
			note: (n) =>
				`Removed ${plural(n, 'repeated row')}. Repeats make some prints count twice and skew the model.`
		},
		{
			id: 'units',
			label: 'Fix units',
			// No FDM nozzle runs above 300 °C, so a value like 444 was typed in °F.
			find: (rows) => rows.filter((r) => r.temp !== null && r.temp > 300).map((r) => r.key),
			apply: (rows, keys) =>
				rows.map((r) =>
					keys.includes(r.key) && r.temp !== null
						? { ...r, temp: Math.round(((r.temp - 32) * 5) / 9) }
						: r
				),
			note: (n) =>
				`Changed ${plural(n, 'temperature')} from °F to °C: 444 °F is 229 °C. Mixed units make the same setting look like two different ones.`
		},
		{
			id: 'impossible',
			label: 'Remove impossible values',
			find: (rows) =>
				rows.filter((r) => r.infill !== null && (r.infill < 0 || r.infill > 100)).map((r) => r.key),
			apply: (rows, keys) => rows.filter((r) => !keys.includes(r.key)),
			note: (n) =>
				`Removed ${plural(n, 'row')} with an infill above 100 %, which cannot happen. It was probably a typing error.`
		}
	];

	let rows = $state<Row[]>(messy.map((r) => ({ ...r })));
	let done = $state<StepId[]>([]);
	let flashing = $state<string[]>([]);
	let busy = $state(false);
	let note = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	function run(step: (typeof steps)[number]) {
		if (busy || done.includes(step.id)) return;
		const keys = step.find(rows);
		const finish = () => {
			rows = step.apply(rows, keys);
			done = [...done, step.id];
			flashing = [];
			busy = false;
			note = `${step.note(keys.length)} ${plural(rows.length, 'row')} left.`;
		};
		if (keys.length === 0) {
			done = [...done, step.id];
			note = 'Nothing to change for this step.';
			return;
		}
		if (!motionAllowed()) return finish();
		busy = true;
		flashing = keys;
		timer = setTimeout(finish, 700);
	}

	function reset() {
		clearTimeout(timer);
		rows = messy.map((r) => ({ ...r }));
		done = [];
		flashing = [];
		busy = false;
		note = `Back to the raw log: ${plural(rows.length, 'row')}.`;
	}

	$effect(() => () => clearTimeout(timer));
	const id = $props.id();
</script>

<div class="clean-log">
	<div class="steps" role="group" aria-label="Cleaning steps">
		{#each steps as step, i (step.id)}
			<button
				type="button"
				class="button button-secondary button-small"
				aria-disabled={done.includes(step.id)}
				onclick={() => run(step)}
			>
				<span class="number" aria-hidden="true">{i + 1}</span>
				{step.label}
				{#if done.includes(step.id)}<span class="visually-hidden">(done)</span>{/if}
			</button>
		{/each}
		<button type="button" class="button button-ghost button-small" onclick={reset}>
			<RotateCcw aria-hidden="true" size={16} /> Start again
		</button>
	</div>

	<Toast message={note} />

	<!-- Focusable so keyboard users can scroll the table sideways. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="table-wrap glass" role="region" aria-labelledby="{id}-caption" tabindex="0">
		<table>
			<caption id="{id}-caption">
				Print log ({plural(rows.length, 'row')}). Try the steps in any order.
			</caption>
			<thead>
				<tr>
					{#each columns as col (col.key)}
						<th scope="col" class:numeric={col.key !== 'id' && col.key !== 'result'}>
							{col.label}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.key)}
					<tr class:flash={flashing.includes(row.key)}>
						{#each columns as col (col.key)}
							{@const value = row[col.key]}
							<td class:numeric={col.key !== 'id' && col.key !== 'result'}>
								{#if value === null}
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
</div>

<style>
	.clean-log {
		display: grid;
		gap: var(--space-3);
	}
	/* The steps stay in view while the table scrolls past. */
	.steps {
		position: sticky;
		inset-block-start: calc(var(--topbar-height) + var(--space-2));
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		padding: var(--space-3);
		border: 1px solid var(--glass-border);
		border-radius: var(--radius);
		background: var(--glass-solid);
		box-shadow: var(--shadow);
	}
	/* aria-disabled rather than disabled, so focus stays on the button just pressed. */
	.steps :global(.button[aria-disabled='true']) {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.number {
		display: inline-grid;
		place-items: center;
		inline-size: 1.25rem;
		block-size: 1.25rem;
		border-radius: 50%;
		background: var(--primary-soft);
		font-size: 0.75rem;
		font-weight: 700;
	}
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
	/* Rows about to change: a tint and a marker, not colour alone. */
	.flash {
		background: var(--accent-soft);
		box-shadow: inset 4px 0 0 var(--accent);
		animation: flash 700ms var(--ease) both;
	}
	@keyframes flash {
		50% {
			background: var(--accent-soft);
		}
		to {
			opacity: calc(1 - 0.6 * var(--move));
		}
	}
	.empty {
		padding: 0 var(--space-1);
		border: 1px dashed var(--danger);
		border-radius: var(--radius-small);
		color: var(--muted);
		font-style: italic;
	}
</style>
