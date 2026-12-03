<script lang="ts">
	import Tags from '@lucide/svelte/icons/tags';
	import Shapes from '@lucide/svelte/icons/shapes';
	import Gamepad from '@lucide/svelte/icons/gamepad-2';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import AiRings from '#lib/interactives/AiRings.svelte';
	import ProgramVsMl from '#lib/interactives/ProgramVsMl.svelte';
	import WorkflowLoop from '#lib/interactives/WorkflowLoop.svelte';
	import ApplicationFilter from '#lib/interactives/ApplicationFilter.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { whatIsMlQuiz } from '#lib/content/quizzes.ts';

	const link = pages[1];
	const sections = [
		{ id: 'what-is-ml', title: 'What machine learning is' },
		{ id: 'ml-vs-programming', title: 'ML and normal programming' },
		{ id: 'types', title: 'Three types of ML' },
		{ id: 'workflow', title: 'The steps of an ML project' },
		{ id: 'applications', title: 'Where ML is used' },
		{ id: 'quiz', title: 'Check what you learned' }
	];
	const sectionTitles = Object.fromEntries(sections.map((s) => [s.id, s.title]));
</script>

<Page {link} {sections}>
	{#snippet lead()}
		<p>
			Machine learning lets a computer learn patterns from examples. This page explains the idea,
			compares it with normal programming, and shows where it is used, in daily life and in 3D
			printing.
		</p>
	{/snippet}

	<Section id="what-is-ml" title="What machine learning is">
		<blockquote class="quote">
			<p>
				“The field of study that gives computers the ability to learn without being explicitly
				programmed.”
			</p>
			<footer>Arthur Samuel, 1959</footer>
		</blockquote>
		<p>
			In simple words: instead of writing every rule yourself, you show the computer many examples
			and it finds the rules. <Term id="machine-learning" text="Machine learning" /> is one part of
			<Term id="artificial-intelligence" />, and <Term id="deep-learning" /> is one part of machine learning.
		</p>
		<p>Point at a ring, or tap it, to see what it means.</p>
		<AiRings />
	</Section>

	<Section id="ml-vs-programming" title="ML and normal programming">
		<p>
			In normal programming, a person writes the rules. In machine learning, the computer works out
			the rules from data and the right answers. The result of learning is a
			<Term id="model" />. Choose a view, then press Play to go through it step by step.
		</p>
		<ProgramVsMl />
		<Callout kind="tip" title="Think of how a child learns">
			<p>
				Nobody gives a child a rule book for colours and shapes. You show them many red things and
				many round things, and they learn to spot new ones. Machine learning works the same way.
			</p>
		</Callout>
	</Section>

	<Section id="types" title="Three types of ML">
		<p>
			Machine learning methods are grouped by the kind of data they learn from: whether each example
			comes with the right answer, or whether the computer learns by trying things.
		</p>
		<div class="grid-auto types">
			<GlassCard title="Supervised learning" icon={Tags} tone="primary">
				<p>
					<Term id="supervised-learning" text="Learns from examples" /> that come with the right answer,
					called a <Term id="label" />.
				</p>
				<ul>
					<li><strong>Everyday:</strong> marking emails as spam, predicting house prices.</li>
					<li>
						<strong>3D printing:</strong> predicting the strength of a part from its settings.
					</li>
				</ul>
				<p>
					It has two kinds of task: <Term id="regression" /> predicts a number and
					<Term id="classification" /> predicts a category.
				</p>
				{#snippet footer()}<p class="lab">Used in Labs 2 and 4.</p>{/snippet}
			</GlassCard>
			<GlassCard title="Unsupervised learning" icon={Shapes} tone="accent">
				<p>
					<Term id="unsupervised-learning" text="Finds patterns in data" /> that has no answers.
				</p>
				<ul>
					<li><strong>Everyday:</strong> grouping shoppers who buy similar things.</li>
					<li>
						<strong>3D printing:</strong> grouping print jobs, or spotting unusual sensor readings.
					</li>
				</ul>
				<p>
					Common tasks are <Term id="clustering" /> and <Term id="anomaly-detection" />.
				</p>
				{#snippet footer()}<p class="lab">Used in Lab 3.</p>{/snippet}
			</GlassCard>
			<GlassCard title="Reinforcement learning" icon={Gamepad}>
				<p>
					<Term id="reinforcement-learning" text="Learns by trial and error" />. It gets a reward
					for good actions and a penalty for bad ones.
				</p>
				<ul>
					<li><strong>Everyday:</strong> game-playing programs, robots learning to walk.</li>
					<li><strong>3D printing:</strong> adjusting settings during a print, in research.</li>
				</ul>
				{#snippet footer()}<p class="lab">Not covered in the labs.</p>{/snippet}
			</GlassCard>
		</div>
		<p>
			Some projects mix the first two. <strong>Semi-supervised learning</strong> uses a few labelled examples
			and many unlabelled ones, which helps when labels are slow or costly to get, such as testing every
			printed part.
		</p>
	</Section>

	<Section id="workflow" title="The steps of an ML project">
		<p>
			Most ML projects follow the same eight steps. The examples follow two projects: predicting
			house prices, and predicting the strength of a printed part. You first
			<Term id="training" text="train" /> a model, then use it to make a
			<Term id="prediction" />.
		</p>
		<WorkflowLoop />
		<Callout kind="note" title="Expect to go back">
			<p>
				After you check the results, you often go back to an earlier step. Real projects go round
				the loop several times.
			</p>
		</Callout>
	</Section>

	<Section id="applications" title="Where ML is used">
		<p>
			Each example below turns an input into an output. Use the buttons to show one type of task.
		</p>
		<ApplicationFilter />
	</Section>

	<Section id="quiz" title="Check what you learned">
		<p>Five short questions. Your answers stay in this browser.</p>
		<QuizSet questions={whatIsMlQuiz} {sectionTitles} />
	</Section>
</Page>

<style>
	.quote {
		margin: 0;
		padding: var(--space-4) var(--space-5);
		border-radius: var(--radius);
		background: var(--primary-soft);
	}
	.quote p {
		font-family: var(--font-heading);
		font-size: var(--step-1);
		color: var(--ink-strong);
	}
	.quote footer {
		margin-block-start: var(--space-2);
		color: var(--ink);
		font-size: var(--step--1);
	}
	.types :global(ul) {
		display: grid;
		gap: var(--space-1);
		padding-inline-start: 1.25rem;
	}
	.lab {
		color: var(--muted);
		font-size: var(--step--1);
	}
</style>
