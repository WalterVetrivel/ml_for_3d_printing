<script lang="ts">
	import type { Confusion } from '#lib/ml/metrics.ts';
	import { accuracy, f1, precision, recall } from '#lib/ml/metrics.ts';

	/**
	 * A 2 × 2 confusion matrix with the four metrics. Each cell names what it counts in words, so
	 * the colours only repeat the meaning: right answers tinted green, mistakes tinted red.
	 */
	type Props = {
		caption: string;
		counts: Confusion;
		/** Names for the positive and negative class, such as "Fail" and "Pass". */
		positive: string;
		negative: string;
	};
	let { caption, counts, positive, negative }: Props = $props();
	const pct = (v: number) => `${Math.round(v * 100)} %`;
	let tiles = $derived([
		{
			name: 'Accuracy',
			value: accuracy(counts),
			formula: '(TP + TN) ÷ total',
			meaning: 'How often the model is right overall.'
		},
		{
			name: 'Precision',
			value: precision(counts),
			formula: 'TP ÷ (TP + FP)',
			meaning: `When it says ${positive.toLowerCase()}, how often that is right.`
		},
		{
			name: 'Recall',
			value: recall(counts),
			formula: 'TP ÷ (TP + FN)',
			meaning: `Of the real ${positive.toLowerCase()} cases, how many it finds.`
		},
		{
			name: 'F1 score',
			value: f1(counts),
			formula: '2 × P × R ÷ (P + R)',
			meaning: 'A balance of precision and recall.'
		}
	]);
</script>

<div class="cm">
	<table>
		<caption>{caption}</caption>
		<thead>
			<tr>
				<td></td>
				<th scope="col">Predicted: {positive}</th>
				<th scope="col">Predicted: {negative}</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<th scope="row">Actually: {positive}</th>
				<td class="right"><strong>{counts.tp}</strong> <span>TP · found</span></td>
				<td class="wrong"><strong>{counts.fn}</strong> <span>FN · missed</span></td>
			</tr>
			<tr>
				<th scope="row">Actually: {negative}</th>
				<td class="wrong"><strong>{counts.fp}</strong> <span>FP · false alarm</span></td>
				<td class="right"><strong>{counts.tn}</strong> <span>TN · cleared</span></td>
			</tr>
		</tbody>
	</table>
	<dl class="tiles">
		{#each tiles as t (t.name)}
			<div class="tile">
				<dt>{t.name}</dt>
				<dd class="value">{pct(t.value)}</dd>
				<dd class="formula">{t.formula}</dd>
				<dd class="meaning">{t.meaning}</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	.cm {
		display: grid;
		gap: var(--space-4);
		container-type: inline-size;
	}
	table {
		border-collapse: separate;
		border-spacing: 4px;
		font-size: var(--step--1);
	}
	caption {
		padding-block-end: var(--space-2);
		text-align: start;
		font-weight: 800;
		color: var(--ink-strong);
	}
	th {
		padding: var(--space-2);
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
		text-align: start;
	}
	thead th {
		text-align: center;
	}
	td {
		padding: var(--space-3);
		border-radius: var(--radius-small);
		text-align: center;
	}
	td strong {
		display: block;
		font-family: var(--font-heading);
		font-size: var(--step-2);
		color: var(--ink-strong);
		font-variant-numeric: tabular-nums;
	}
	td span {
		color: var(--ink);
	}
	.right {
		background: var(--success-soft);
	}
	.wrong {
		background: var(--danger-soft);
	}
	.tiles {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
	}
	.tile {
		display: grid;
		gap: var(--space-1);
		align-content: start;
		padding: var(--space-3);
		border: 1px solid var(--glass-border);
		border-radius: var(--radius);
		background: var(--glass);
	}
	.tile dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	.tile dd {
		margin: 0;
	}
	.value {
		font-family: var(--font-heading);
		font-size: var(--step-2);
		font-weight: 700;
		color: var(--ink-strong);
		font-variant-numeric: tabular-nums;
	}
	.formula {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		color: var(--muted);
	}
	.meaning {
		font-size: var(--step--1);
	}
</style>
