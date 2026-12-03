<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Plus from '@lucide/svelte/icons/plus';

	/**
	 * Traditional programming above machine learning, with the spam example from deck slide 6.
	 * Each is drawn as two inputs joined by a plus, then an arrow to the process, then an arrow
	 * to the result. On narrow screens the same diagram runs top to bottom.
	 */
	type Box = { title: string; text: string };
	type View = {
		id: string;
		label: string;
		inputs: [Box, Box];
		process: Box;
		output: Box;
		summary: string;
	};

	const views: View[] = [
		{
			id: 'traditional',
			label: 'Traditional programming',
			inputs: [
				{ title: 'Rules', text: 'A person writes: "If the email contains lottery, it is spam."' },
				{ title: 'Data', text: 'A new email arrives.' }
			],
			process: { title: 'Program', text: 'The computer follows the rules exactly.' },
			output: { title: 'Answers', text: 'Spam or not spam.' },
			summary:
				'A person writes every rule. The program is only as good as the rules, and someone must update them by hand.'
		},
		{
			id: 'ml',
			label: 'Machine learning',
			inputs: [
				{ title: 'Data', text: 'Thousands of past emails.' },
				{ title: 'Answers', text: 'Each past email is marked spam or not spam.' }
			],
			process: {
				title: 'Algorithm',
				text: 'It finds the patterns that separate spam from normal email.'
			},
			output: { title: 'Model', text: 'Learned rules that can label new emails.' },
			summary:
				'The computer finds the rules from examples. To improve it, you give it more or better examples.'
		}
	];
</script>

<div class="program-vs-ml">
	{#each views as view (view.id)}
		<figure class="flow glass flow-{view.id}">
			<figcaption>
				<strong class="label">{view.label}</strong>
				<span class="visually-hidden">
					: {view.inputs[0].title} and {view.inputs[1].title} go into the {view.process.title.toLowerCase()},
					which gives the {view.output.title.toLowerCase()}.
				</span>
			</figcaption>
			<div class="diagram">
				<div class="box input">
					<strong>{view.inputs[0].title}</strong>
					<span>{view.inputs[0].text}</span>
				</div>
				<span class="link" aria-hidden="true"><Plus size={20} /></span>
				<div class="box input">
					<strong>{view.inputs[1].title}</strong>
					<span>{view.inputs[1].text}</span>
				</div>
				<span class="link arrow" aria-hidden="true"><ArrowRight size={22} /></span>
				<div class="box process">
					<strong>{view.process.title}</strong>
					<span>{view.process.text}</span>
				</div>
				<span class="link arrow" aria-hidden="true"><ArrowRight size={22} /></span>
				<div class="box output">
					<strong>{view.output.title}</strong>
					<span>{view.output.text}</span>
				</div>
			</div>
			<p class="summary">{view.summary}</p>
		</figure>
	{/each}
</div>

<style>
	.program-vs-ml {
		display: grid;
		gap: var(--space-4);
		container-type: inline-size;
	}
	.flow {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: var(--space-4) var(--space-5);
	}
	.label {
		font-family: var(--font-heading);
		font-size: var(--step-1);
		color: var(--tone-navy);
	}
	.flow-ml .label {
		color: var(--tone-green);
	}
	.diagram {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: stretch;
		gap: var(--space-1);
	}
	.box {
		display: grid;
		align-content: start;
		gap: var(--space-1);
		padding: var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-small);
		background: var(--surface);
		font-size: var(--step--1);
	}
	.box strong {
		font-family: var(--font-heading);
		font-size: var(--step-0);
		color: var(--ink-strong);
	}
	.input {
		border-color: color-mix(in srgb, var(--tone-sky) 40%, transparent);
		background: var(--tone-sky-soft);
	}
	.process {
		border-color: color-mix(in srgb, var(--tone-purple) 40%, transparent);
		background: var(--tone-purple-soft);
	}
	.output {
		border-color: color-mix(in srgb, var(--tone-green) 40%, transparent);
		background: var(--tone-green-soft);
	}
	.link {
		display: grid;
		place-items: center;
		color: var(--muted);
	}
	/* Top to bottom on narrow screens. */
	.arrow :global(svg) {
		rotate: 90deg;
	}
	@container (width >= 44rem) {
		.diagram {
			grid-template-columns:
				minmax(0, 1fr) auto minmax(0, 1fr) 2.5rem minmax(0, 1fr)
				2.5rem minmax(0, 1fr);
			align-items: stretch;
			gap: var(--space-1);
		}
		.arrow :global(svg) {
			rotate: 0deg;
		}
		.arrow:dir(rtl) :global(svg) {
			rotate: 180deg;
		}
	}
	.summary {
		margin: 0;
		color: var(--ink);
	}
</style>
