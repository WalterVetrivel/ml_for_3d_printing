<script lang="ts">
	import Play from '@lucide/svelte/icons/play';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { motionAllowed } from '#lib/client/settings.svelte.ts';

	/**
	 * Traditional programming next to machine learning, with the spam example from deck slide 6.
	 * Pick a view, then press Play to light up each step in turn. A live region reads each step.
	 */
	type Box = { kind: 'input' | 'process' | 'output'; title: string; text: string };
	type View = { id: 'traditional' | 'ml'; label: string; boxes: Box[]; summary: string };

	const views: View[] = [
		{
			id: 'traditional',
			label: 'Traditional programming',
			boxes: [
				{
					kind: 'input',
					title: 'Rules',
					text: 'A person writes: "If the email contains lottery, mark it as spam."'
				},
				{ kind: 'input', title: 'Data', text: 'A new email arrives.' },
				{ kind: 'process', title: 'Program', text: 'The computer follows the rules exactly.' },
				{ kind: 'output', title: 'Answer', text: 'Spam or not spam.' }
			],
			summary:
				'A person writes the rules. The program is only as good as the rules, and someone must update them by hand.'
		},
		{
			id: 'ml',
			label: 'Machine learning',
			boxes: [
				{ kind: 'input', title: 'Data', text: 'Thousands of past emails.' },
				{
					kind: 'input',
					title: 'Answers',
					text: 'Each past email is marked spam or not spam.'
				},
				{
					kind: 'process',
					title: 'Algorithm',
					text: 'It finds the patterns that separate spam from normal email.'
				},
				{
					kind: 'output',
					title: 'Model',
					text: 'Learned rules that can label new emails.'
				}
			],
			summary:
				'The computer finds the rules from examples. To improve it, you give it more or better examples.'
		}
	];

	const id = $props.id();
	let viewId = $state<View['id']>('traditional');
	let view = $derived(views.find((v) => v.id === viewId) ?? views[0]);
	/** How many boxes are lit. -1 means the animation has not run. */
	let step = $state(-1);
	let message = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	function stop() {
		clearTimeout(timer);
		timer = undefined;
	}

	function choose(next: View['id']) {
		stop();
		viewId = next;
		step = -1;
		message = '';
	}

	function play() {
		stop();
		const boxes = view.boxes;
		if (!motionAllowed()) {
			step = boxes.length;
			message = `${view.label}: ${boxes.map((b) => `${b.title}. ${b.text}`).join(' ')}`;
			return;
		}
		step = 0;
		const advance = () => {
			const box = boxes[step];
			message = `${box.title}: ${box.text}`;
			step++;
			if (step < boxes.length) timer = setTimeout(advance, 1100);
			else timer = undefined;
		};
		advance();
	}

	function lit(index: number) {
		return step === -1 || index < step;
	}

	$effect(() => stop);
</script>

<div class="program-vs-ml">
	<fieldset class="choice">
		<legend>Show</legend>
		{#each views as v (v.id)}
			<label>
				<input
					type="radio"
					name="{id}-view"
					value={v.id}
					checked={viewId === v.id}
					onchange={() => choose(v.id)}
				/>
				{v.label}
			</label>
		{/each}
	</fieldset>

	<figure class="flow glass" aria-labelledby="{id}-caption">
		<ol class="boxes" class:playing={step >= 0}>
			{#each view.boxes as box, i (view.id + box.title)}
				<li class="box {box.kind}" class:lit={lit(i)}>
					<strong>{box.title}</strong>
					<span>{box.text}</span>
				</li>
			{/each}
		</ol>
		<figcaption id="{id}-caption">{view.summary}</figcaption>
	</figure>

	<div class="controls">
		<button type="button" class="button button-primary" onclick={play}>
			{#if step >= view.boxes.length}
				<RotateCcw aria-hidden="true" size={18} /> Play again
			{:else}
				<Play aria-hidden="true" size={18} /> Play the steps
			{/if}
		</button>
	</div>
	<p class="visually-hidden" aria-live="polite">{message}</p>
</div>

<style>
	.program-vs-ml {
		display: grid;
		gap: var(--space-4);
	}
	.choice {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		margin: 0;
		padding: 0;
		border: 0;
	}
	.choice legend {
		float: inline-start;
		margin-inline-end: var(--space-2);
		font-weight: 700;
	}
	.choice label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 2.75rem;
		cursor: pointer;
	}
	.choice input {
		inline-size: 1.25rem;
		block-size: 1.25rem;
		accent-color: var(--primary);
	}
	.flow {
		display: grid;
		gap: var(--space-4);
		margin: 0;
		padding: var(--space-5);
	}
	.boxes {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
		counter-reset: box;
	}
	.box {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--space-1);
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-small);
		background: var(--surface);
		transition:
			opacity var(--dur) var(--ease),
			translate var(--dur) var(--ease);
	}
	.box.process {
		background: var(--primary-soft);
	}
	.box.output {
		background: var(--accent-soft);
	}
	.box strong {
		font-family: var(--font-heading);
		color: var(--ink-strong);
	}
	/* While playing, boxes that are not lit yet fade back. Text stays readable. */
	.playing .box:not(.lit) {
		opacity: 0.5;
		translate: 0 calc(4px * var(--move));
	}
	.flow figcaption {
		color: var(--ink);
	}
	.controls {
		display: flex;
		gap: var(--space-3);
	}
</style>
