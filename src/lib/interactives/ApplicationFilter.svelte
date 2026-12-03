<script lang="ts">
	import { flushSync } from 'svelte';
	import type { Component } from 'svelte';
	import Mail from '@lucide/svelte/icons/mail';
	import ScanFace from '@lucide/svelte/icons/scan-face';
	import Users from '@lucide/svelte/icons/users';
	import CreditCard from '@lucide/svelte/icons/credit-card';
	import Stethoscope from '@lucide/svelte/icons/stethoscope';
	import Route from '@lucide/svelte/icons/route';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import Dumbbell from '@lucide/svelte/icons/dumbbell';
	import ScanSearch from '@lucide/svelte/icons/scan-search';
	import Thermometer from '@lucide/svelte/icons/thermometer';
	import Timer from '@lucide/svelte/icons/timer';
	import Boxes from '@lucide/svelte/icons/boxes';
	import WandSparkles from '@lucide/svelte/icons/wand-sparkles';
	import { applications, typeNames, type AppType } from '#lib/content/applications.ts';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';

	/**
	 * Where ML is used, in everyday life and in 3D printing (deck slide 30). Filter buttons show one
	 * type of task. Where the browser supports element-scoped view transitions, the cards slide
	 * into place; elsewhere the list simply updates.
	 */
	type Filter = 'all' | AppType;
	const filters: { id: Filter; label: string }[] = [
		{ id: 'all', label: 'All' },
		...(Object.keys(typeNames) as AppType[]).map((t) => ({ id: t, label: typeNames[t] }))
	];
	const icons: Record<string, Component> = {
		spam: Mail,
		'face-unlock': ScanFace,
		recommendations: Users,
		fraud: CreditCard,
		screening: Stethoscope,
		'travel-time': Route,
		parameters: SlidersHorizontal,
		properties: Dumbbell,
		defects: ScanSearch,
		'sensor-anomalies': Thermometer,
		'time-cost': Timer,
		'job-groups': Boxes,
		generative: WandSparkles
	};
	const groups = [
		{ id: 'everyday', title: 'In everyday life' },
		{ id: 'printing', title: 'In 3D printing' }
	] as const;

	const id = $props.id();
	let filter = $state<Filter>('all');
	let shown = $derived(applications.filter((a) => filter === 'all' || a.type === filter));
	let status = $derived(
		filter === 'all'
			? `Showing all ${applications.length} examples.`
			: `Showing ${shown.length} of ${applications.length} examples: ${filters.find((f) => f.id === filter)?.label}.`
	);
	let scope: HTMLElement;
	/** Transitions still running; a quick second press can overlap the first. */
	let running = 0;

	type ScopedTransition = (update: () => void) => {
		ready: Promise<void>;
		finished: Promise<void>;
	};

	function choose(next: Filter) {
		if (next === filter) return;
		const start = (scope as HTMLElement & { startViewTransition?: ScopedTransition })
			.startViewTransition;
		if (!start || !motionAllowed()) {
			filter = next;
			return;
		}
		// Cards get their own transition names only now, so page-to-page transitions leave them be.
		scope.classList.add('filtering');
		running++;
		const transition = start.call(scope, () => {
			filter = next;
			flushSync();
		});
		// A quick second press skips the running transition; that is fine.
		transition.ready.catch(() => {});
		void transition.finished.finally(() => {
			running--;
			if (running === 0) scope.classList.remove('filtering');
		});
	}
</script>

<div class="application-filter">
	<div class="filters" role="group" aria-label="Show examples of">
		{#each filters as f (f.id)}
			<button
				type="button"
				class="button button-secondary button-small"
				aria-pressed={filter === f.id}
				aria-controls="{id}-list"
				onclick={() => choose(f.id)}
			>
				{f.label}
			</button>
		{/each}
	</div>
	<p class="status" role="status">{status}</p>

	<div class="groups" id="{id}-list" bind:this={scope}>
		{#each groups as group (group.id)}
			{@const items = shown.filter((a) => a.group === group.id)}
			<section class="group" aria-labelledby="{id}-{group.id}">
				<h3 id="{id}-{group.id}">{group.title}</h3>
				{#if items.length > 0}
					<ul class="cards">
						{#each items as app (app.id)}
							{@const Icon = icons[app.id]}
							<li class="card glass type-{app.type}">
								<span class="graphic" aria-hidden="true"><Icon size={28} /></span>
								<h4>{app.title}</h4>
								<p class="description">{app.description}</p>
								<p class="tag"><span class="visually-hidden">Type: </span>{typeNames[app.type]}</p>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="empty">No examples of this type here.</p>
				{/if}
			</section>
		{/each}
	</div>
</div>

<style>
	.application-filter {
		display: grid;
		gap: var(--space-3);
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.filters :global(.button[aria-pressed='true']) {
		border-color: var(--primary);
		background: var(--primary);
		color: var(--on-primary);
	}
	.status {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.groups {
		display: grid;
		gap: var(--space-5);
	}
	.group {
		display: grid;
		gap: var(--space-3);
	}
	.group h3 {
		font-size: var(--step-1);
	}
	.cards {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
	}
	.card {
		--tone: var(--tone-navy);
		--tone-soft: var(--tone-navy-soft);
		display: grid;
		grid-template-rows: auto auto 1fr auto;
		justify-items: start;
		gap: var(--space-2);
		padding: var(--space-4);
	}
	.type-classification {
		--tone: var(--tone-sky);
		--tone-soft: var(--tone-sky-soft);
	}
	.type-regression {
		--tone: var(--tone-green);
		--tone-soft: var(--tone-green-soft);
	}
	.type-clustering {
		--tone: var(--tone-purple);
		--tone-soft: var(--tone-purple-soft);
	}
	.type-anomaly {
		--tone: var(--tone-orange);
		--tone-soft: var(--tone-orange-soft);
	}
	/* Each card moves on its own during a filter transition. */
	.groups:global(.filtering) .card {
		view-transition-name: match-element;
		view-transition-class: app-card;
	}
	.graphic {
		display: grid;
		place-items: center;
		inline-size: 3.25rem;
		block-size: 3.25rem;
		border-radius: 50%;
		background: var(--tone-soft);
		color: var(--tone);
	}
	.card h4 {
		font-size: var(--step-0);
	}
	.description {
		font-size: var(--step--1);
	}
	.tag {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0.125rem var(--space-2);
		border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
		border-radius: 999px;
		background: var(--tone-soft);
		color: var(--tone);
		font-size: 0.8125rem;
		font-weight: 700;
	}
	.tag::before {
		content: '';
		inline-size: 0.5rem;
		block-size: 0.5rem;
		border-radius: 50%;
		background: currentColor;
	}
	.empty {
		color: var(--muted);
	}
	:global(::view-transition-group(.app-card)) {
		animation-duration: var(--dur-slow);
		animation-timing-function: var(--ease);
	}
	:global(::view-transition-new(.app-card):only-child) {
		animation: card-in var(--dur) var(--ease-out) both;
	}
	:global(::view-transition-old(.app-card):only-child) {
		animation: card-out var(--dur-fast) ease-in both;
	}
	@keyframes -global-card-in {
		from {
			opacity: 0;
			scale: 0.96;
		}
	}
	@keyframes -global-card-out {
		to {
			opacity: 0;
			scale: 0.96;
		}
	}
</style>
