<script lang="ts">
	import Tabs from '#lib/components/ui/Tabs.svelte';

	/**
	 * Survivorship bias (deck slide 12): bullet holes on planes that came back. Three steps as tabs:
	 * the data, the obvious fix, the insight. The drawing changes with the step.
	 */
	const steps = [
		{
			id: 'data',
			label: '1. The data',
			title: 'The data',
			text: 'Engineers marked the bullet holes on bombers that came back. The holes were on the wings, the body and the tail.',
			picture:
				'Top view of a bomber. Dots for bullet holes cover the wings, the body and the tail. The engines and the cockpit have none.'
		},
		{
			id: 'fix',
			label: '2. The obvious fix',
			title: 'The obvious fix',
			text: 'Most people say: add armour where the holes are. Where would you put it?',
			picture:
				'The same bomber with the wings, the body and the tail shaded, where most people would add armour.'
		},
		{
			id: 'insight',
			label: '3. The insight',
			title: 'The insight',
			text: 'Planes hit in the engines or the cockpit never came back, so those holes are missing from the data. Armour the places with no holes.',
			picture:
				'The same bomber with the engines and the cockpit circled: the places where hits brought planes down.'
		}
	];
	let selected = $state('data');
	let step = $derived(steps.find((s) => s.id === selected) ?? steps[0]);

	// Bullet holes on returning planes: wings, body and tail, never engines or cockpit.
	const holes = [
		[40, 212],
		[58, 208],
		[70, 216],
		[150, 206],
		[160, 214],
		[140, 211],
		[170, 200],
		[240, 205],
		[248, 213],
		[330, 209],
		[345, 214],
		[360, 211],
		[318, 216],
		[196, 120],
		[205, 140],
		[198, 255],
		[204, 270],
		[195, 292],
		[206, 308],
		[150, 353],
		[165, 349],
		[240, 350],
		[252, 355],
		[200, 338]
	];
</script>

<div class="survivor">
	<svg class="plane step-{selected}" viewBox="0 0 400 390" role="img" aria-label={step.picture}>
		<g class="body">
			<polygon class="part wing" points="200,175 385,203 385,222 200,218 15,222 15,203" />
			<polygon class="part tail" points="200,322 275,346 275,362 200,356 125,362 125,346" />
			<rect class="part fuselage" x="184" y="40" width="32" height="320" rx="16" />
			<ellipse class="engine" cx="110" cy="198" rx="13" ry="26" />
			<ellipse class="engine" cx="290" cy="198" rx="13" ry="26" />
			<ellipse class="cockpit" cx="200" cy="74" rx="10" ry="16" />
		</g>
		<g class="holes">
			{#each holes as [cx, cy], i (i)}
				<circle {cx} {cy} r="3.5" />
			{/each}
		</g>
		<g class="weak-spots">
			<circle cx="110" cy="198" r="38" />
			<circle cx="290" cy="198" r="38" />
			<circle cx="200" cy="74" r="32" />
			<text x="110" y="148" text-anchor="middle">Engine</text>
			<text x="290" y="148" text-anchor="middle">Engine</text>
			<text x="252" y="56" text-anchor="start">Cockpit</text>
		</g>
	</svg>

	<div class="text">
		<Tabs label="The plane story" tabs={steps} bind:selected>
			{#snippet panel(s: { text: string })}
				<p>{s.text}</p>
			{/snippet}
		</Tabs>
		<p class="key">
			<span class="dot" aria-hidden="true"></span> Bullet hole on a plane that came back
		</p>
	</div>
</div>

<style>
	.survivor {
		display: grid;
		gap: var(--space-5);
		align-items: center;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	.plane {
		inline-size: 100%;
		max-inline-size: 24rem;
		justify-self: center;
	}
	.text {
		display: grid;
		gap: var(--space-3);
	}
	.part,
	.engine,
	.cockpit {
		fill: var(--surface);
		stroke: var(--ink-strong);
		stroke-width: 2;
		transition: fill var(--dur) var(--ease);
	}
	.engine,
	.cockpit {
		fill: var(--bg-2);
	}
	.holes circle {
		fill: var(--ink-strong);
	}
	/* Step 2: shade where the holes are. */
	.step-fix .part {
		fill: var(--primary-soft);
		stroke: var(--primary);
	}
	/* Step 3: circle the places with no holes. */
	.weak-spots {
		opacity: 0;
		transition: opacity var(--dur) var(--ease);
	}
	.step-insight .weak-spots {
		opacity: 1;
	}
	.weak-spots circle {
		fill: none;
		stroke: var(--accent-text);
		stroke-width: 3;
		stroke-dasharray: 6 5;
	}
	.weak-spots text {
		fill: var(--accent-text);
		font-family: var(--font-body);
		font-size: 15px;
		font-weight: 700;
	}
	.step-insight .engine,
	.step-insight .cockpit {
		fill: var(--accent-soft);
	}
	.key {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--muted);
		font-size: var(--step--1);
	}
	.dot {
		inline-size: 0.5rem;
		block-size: 0.5rem;
		border-radius: 50%;
		background: var(--ink-strong);
	}
</style>
