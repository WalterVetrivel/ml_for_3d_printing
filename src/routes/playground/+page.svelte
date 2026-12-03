<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import Tabs from '#lib/components/ui/Tabs.svelte';
	import { createModelWorker, type ModelWorker } from '#lib/client/ml-worker.ts';
	import { pages } from '#lib/content/pages.ts';
	import ReadMore from '#lib/components/ui/ReadMore.svelte';
	import DatasetPanel from '#lib/interactives/playground/DatasetPanel.svelte';
	import type { DatasetId } from '#lib/interactives/playground/fields.ts';
	import RegressionPanel from '#lib/interactives/playground/RegressionPanel.svelte';
	import ClassificationPanel from '#lib/interactives/playground/ClassificationPanel.svelte';
	import ClusteringPanel from '#lib/interactives/playground/ClusteringPanel.svelte';
	import AnomalyPanel from '#lib/interactives/playground/AnomalyPanel.svelte';
	import '#lib/interactives/playground/playground.css';

	const link = pages[4];
	const sections = [
		{ id: 'try-it', title: 'Train a model' },
		{ id: 'how-it-works', title: 'How the playground works' }
	];

	type Tab = { id: 'regression' | 'classification' | 'clustering' | 'anomaly'; label: string };
	const tabs: Tab[] = [
		{ id: 'regression', label: 'Regression' },
		{ id: 'classification', label: 'Classification' },
		{ id: 'clustering', label: 'Clustering' },
		{ id: 'anomaly', label: 'Anomaly' }
	];
	const datasetFor: Record<Tab['id'], DatasetId> = {
		regression: 'prints',
		classification: 'prints',
		clustering: 'jobs',
		anomaly: 'nozzle'
	};

	let tab = $state<Tab['id']>('regression');
	// Shows the dataset the chosen tab uses; the visitor can still pick another to look at.
	let dataset = $derived<DatasetId>(datasetFor[tab]);
	let worker = $state<ModelWorker | null>(null);
	let workerError = $state('');
	let wide = $state(false);
	// A tab's panel is built the first time it is opened, then kept, so its results stay.
	let opened = $state<Tab['id'][]>(['regression']);
	$effect(() => {
		if (!opened.includes(tab)) opened.push(tab);
	});

	// Start the worker in the browser only; prerendering has no workers.
	$effect(() => {
		try {
			const w = createModelWorker();
			worker = w;
			return () => w.terminate();
		} catch {
			workerError =
				'This browser could not start the models. Try an up-to-date version of Chrome, Edge, Firefox or Safari.';
		}
	});

	/** Two columns when the playground is wide enough, otherwise the dataset is a disclosure. */
	function measure(el: HTMLElement) {
		const observer = new ResizeObserver(([entry]) => {
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
			wide = entry.contentRect.width >= 52 * rem;
		});
		observer.observe(el);
		return () => observer.disconnect();
	}
</script>

<Page {link} {sections} wide>
	{#snippet lead()}
		<p>
			Train regression, classification, clustering and anomaly models on the simulated lab data.
			Everything runs in your browser, and nothing you do here is sent anywhere.
		</p>
	{/snippet}

	<Section id="try-it" title="Train a model">
		{#if workerError}
			<p class="error" role="alert">{workerError}</p>
		{/if}
		<div class={['playground', wide && 'two-columns']} {@attach measure}>
			{#if wide}
				<aside class="data glass" aria-labelledby="dataset-heading">
					<h3 id="dataset-heading">The data</h3>
					<DatasetPanel bind:dataset />
				</aside>
			{:else}
				<details class="data glass">
					<summary>
						<span>The data</span>
						<ChevronDown aria-hidden="true" size={20} />
					</summary>
					<div class="details-body"><DatasetPanel bind:dataset /></div>
				</details>
			{/if}
			<div class="tools">
				<Tabs label="Kind of model" {tabs} bind:selected={tab}>
					{#snippet panel(t: Tab)}
						{#if !opened.includes(t.id)}
							<p class="hint">Open this tab to train a {t.label.toLowerCase()} model.</p>
						{:else if t.id === 'regression'}
							<RegressionPanel {worker} />
						{:else if t.id === 'classification'}
							<ClassificationPanel {worker} />
						{:else if t.id === 'clustering'}
							<ClusteringPanel {worker} />
						{:else}
							<AnomalyPanel {worker} />
						{/if}
					{/snippet}
				</Tabs>
			</div>
		</div>
	</Section>

	<Section id="how-it-works" title="How the playground works">
		<p>
			Each tab trains a small model in a background thread of your browser, so the page stays quick
			while it works. The models are written for this site and checked against scikit-learn, the
			Python library the labs use.
		</p>
		<ul>
			<li>
				The data is split into a training set and a test set at random. The random seed fixes the
				split, so the same seed always gives the same results. Change it to see how much the results
				move with a different split.
			</li>
			<li>
				The numbers in each result come from the test set: prints the model never saw while
				training.
			</li>
			<li>
				All data is simulated, from the lab notebooks. Read
				<ReadMore path="data/" section="splitting" text="why we split the data" /> and
				<ReadMore path="models/" section="how-models-learn" text="how a model learns" /> for the ideas
				behind each tab.
			</li>
		</ul>
	</Section>
</Page>

<style>
	.playground {
		display: grid;
		gap: var(--space-5);
		min-inline-size: 0;
	}
	.playground.two-columns {
		grid-template-columns: 18rem minmax(0, 1fr);
		align-items: start;
	}
	.data {
		min-inline-size: 0;
		padding: var(--space-5);
	}
	aside.data {
		display: grid;
		gap: var(--space-4);
	}
	aside h3 {
		font-size: var(--step-1);
	}
	details.data {
		padding-block: var(--space-2);
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-block-size: 2.75rem;
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary :global(svg) {
		transition: rotate calc(var(--dur) * var(--move)) var(--ease);
	}
	details[open] summary :global(svg) {
		rotate: 180deg;
	}
	summary:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 4px;
		border-radius: var(--radius-small);
	}
	.details-body {
		padding-block: var(--space-4) var(--space-3);
	}
	.tools {
		min-inline-size: 0;
	}
	.hint {
		color: var(--muted);
	}
	.error {
		color: var(--danger);
		font-weight: 700;
	}
</style>
