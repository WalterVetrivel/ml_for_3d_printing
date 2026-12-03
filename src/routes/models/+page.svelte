<script lang="ts">
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import ClipboardCheck from '@lucide/svelte/icons/clipboard-check';
	import Database from '@lucide/svelte/icons/database';
	import Cog from '@lucide/svelte/icons/cog';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import Callout from '#lib/components/ui/Callout.svelte';
	import Term from '#lib/components/ui/Term.svelte';
	import QuizSet from '#lib/components/ui/QuizSet.svelte';
	import TaskTag from '#lib/components/ui/TaskTag.svelte';
	import type { AppType } from '#lib/content/applications.ts';
	import KeyPoints from '#lib/components/ui/KeyPoints.svelte';
	import ConfusionMatrix from '#lib/components/charts/ConfusionMatrix.svelte';
	import FitTheLine from '#lib/interactives/FitTheLine.svelte';
	import ClassifyAPrint from '#lib/interactives/ClassifyAPrint.svelte';
	import KMeansStepper from '#lib/interactives/KMeansStepper.svelte';
	import AnomalySlider from '#lib/interactives/AnomalySlider.svelte';
	import FitDegree from '#lib/interactives/FitDegree.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { modelsQuiz } from '#lib/content/quizzes.ts';

	const link = pages[3];
	const sections = [
		{ id: 'how-models-learn', title: 'How a model learns' },
		{ id: 'regression', title: 'Regression' },
		{ id: 'classification', title: 'Classification' },
		{ id: 'clustering', title: 'Clustering' },
		{ id: 'anomaly-detection', title: 'Anomaly detection' },
		{ id: 'fitting', title: 'Underfitting and overfitting' },
		{ id: 'algorithms', title: 'Common algorithms' },
		{ id: 'key-points', title: 'Key points', revise: true, icon: ListChecks },
		{ id: 'quiz', title: 'Check what you learned', revise: true, icon: ClipboardCheck }
	];
	const sectionTitles = Object.fromEntries(sections.map((s) => [s.id, s.title]));

	const houses = [
		{ house: 'A', actual: 60, predicted: 58 },
		{ house: 'B', actual: 75, predicted: 80 },
		{ house: 'C', actual: 50, predicted: 49 },
		{ house: 'D', actual: 90, predicted: 86 }
	];

	const algorithms: { name: string; tasks: AppType[]; what: string; example: string }[] = [
		{
			name: 'Linear regression',
			tasks: ['regression'],
			what: 'Fits the straight line (or flat surface) that best matches the data.',
			example: 'Predict strength from the print settings.'
		},
		{
			name: 'Logistic regression',
			tasks: ['classification'],
			what: 'An S-shaped curve turns the inputs into a probability from 0 to 1.',
			example: 'Will this print pass or fail?'
		},
		{
			name: 'Decision tree',
			tasks: ['classification', 'regression'],
			what: 'Asks a chain of yes or no questions about the features.',
			example: 'Is the speed above 90 mm/s? Is the nozzle above 225 °C?'
		},
		{
			name: 'Random forest',
			tasks: ['classification', 'regression'],
			what: 'Many trees, each trained on a random sample, vote. More reliable than one tree.',
			example: 'Predict strength more accurately than a straight line.'
		},
		{
			name: 'Support vector machine',
			tasks: ['classification', 'regression'],
			what: 'Draws the boundary with the widest gap between the classes.',
			example: 'Recognising handwritten digits.'
		},
		{
			name: 'K-nearest neighbours',
			tasks: ['classification'],
			what: 'Predicts from the k most similar known examples.',
			example: 'Recommending products like ones you bought.'
		},
		{
			name: 'K-means',
			tasks: ['clustering'],
			what: 'Groups points around k centres, moving the centres until they settle.',
			example: 'Group print jobs into draft, standard and fine detail.'
		},
		{
			name: 'Isolation Forest',
			tasks: ['anomaly'],
			what: 'Unusual points are cut off from the rest in very few random splits.',
			example: 'Flag faults in a nozzle temperature log.'
		}
	];
</script>

<Page {link} {sections}>
	{#snippet lead()}
		<p>
			How models learn from data, the four main kinds of task, how to measure a model, and how to
			tell when it has learned too little or too much. Every example runs in your browser on
			simulated 3D printing data.
		</p>
	{/snippet}

	<Section id="how-models-learn" title="How a model learns">
		<p>
			Every <Term id="supervised-learning" text="supervised" /> model follows the same three steps. The
			examples below use a simulated print log.
		</p>
		<ol class="strip grid-3">
			<li>
				<GlassCard title="1. Train" icon={Database} iconTone="sky" compact>
					<p>The model sees past examples: the features and the right answers.</p>
				</GlassCard>
			</li>
			<li>
				<GlassCard title="2. Learn" icon={Cog} iconTone="purple" compact>
					<p>It finds the pattern that links the features to the answer, such as a line.</p>
				</GlassCard>
			</li>
			<li>
				<GlassCard title="3. Predict" icon={Sparkles} iconTone="green" compact>
					<p>For a new example, it uses the pattern to give an answer.</p>
				</GlassCard>
			</li>
		</ol>
	</Section>

	<Section id="regression" title="Regression">
		<p>
			<Term id="regression" text="Regression" /> predicts a number, such as the strength of a part. With
			one feature we can draw it: the line is the model. Try to fit the line yourself, then let the model
			find the best line.
		</p>
		<FitTheLine />
		<p>
			Real models use all the features, not only infill. Other regression tasks in 3D printing:
			surface roughness, print time and material cost. Outside printing: house prices.
		</p>
		<h3>Measuring a regression model</h3>
		<p>
			Each prediction misses by some amount: actual minus predicted. The metrics sum up the misses
			over the test set. Here they are for four example houses, with prices in ₹ lakh.
		</p>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="table-wrap glass" role="region" aria-labelledby="houses-caption" tabindex="0">
			<table class="houses">
				<caption id="houses-caption">Four test houses (illustrative)</caption>
				<thead>
					<tr>
						<th scope="col">House</th>
						<th scope="col">Actual</th>
						<th scope="col">Predicted</th>
						<th scope="col">Miss</th>
					</tr>
				</thead>
				<tbody>
					{#each houses as h (h.house)}
						<tr>
							<th scope="row">{h.house}</th>
							<td>{h.actual}</td>
							<td>{h.predicted}</td>
							<td>{Math.abs(h.actual - h.predicted)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<dl class="metrics grid-auto">
			<div class="glass">
				<dt><Term id="mae" text="MAE" /> · mean absolute error</dt>
				<dd class="value">3.0</dd>
				<dd>(2 + 5 + 1 + 4) ÷ 4. The average miss, in ₹ lakh.</dd>
			</div>
			<div class="glass">
				<dt>MSE · mean squared error</dt>
				<dd class="value">11.5</dd>
				<dd>(4 + 25 + 1 + 16) ÷ 4. Squaring makes big misses count much more.</dd>
			</div>
			<div class="glass">
				<dt>RMSE · root mean squared error</dt>
				<dd class="value">3.4</dd>
				<dd>√11.5. Back in ₹ lakh, and still strict on big misses.</dd>
			</div>
			<div class="glass">
				<dt>R² · share explained</dt>
				<dd class="value">0.95</dd>
				<dd>1 is perfect; 0 is no better than always guessing the average (68.75).</dd>
			</div>
		</dl>
		<p>Lower is better for MAE, MSE and RMSE. Higher is better for R².</p>
	</Section>

	<Section id="classification" title="Classification">
		<p>
			<Term id="classification" text="Classification" /> predicts a category, such as pass or fail. The
			model below is a logistic regression. It learns a <Term id="decision-boundary" />: prints on
			one side are predicted to pass, on the other side to fail.
		</p>
		<ClassifyAPrint />
		<h3>Why recall matters when a miss is costly</h3>
		<p>
			A <Term id="confusion-matrix" /> counts right and wrong answers. Here is an illustrative screening
			test for a disease: 100 patients, 20 of whom have it.
		</p>
		<div class="glass example">
			<ConfusionMatrix
				caption="Screening test, 100 patients (illustrative)"
				counts={{ tp: 15, fn: 5, fp: 8, tn: 72 }}
				positive="Disease"
				negative="Healthy"
			/>
		</div>
		<Callout kind="warning" title="Accuracy can hide misses">
			<p>
				Accuracy is 87 %, which sounds good, yet 5 of the 20 patients were missed. When a miss is
				costly, watch <Term id="recall" />. When false alarms are costly, watch
				<Term id="precision" />. For prints, a missed failure wastes hours, so recall matters most.
			</p>
		</Callout>
	</Section>

	<Section id="clustering" title="Clustering">
		<p>
			<Term id="clustering" text="Clustering" /> groups similar items when there are no labels. K-means
			is the most common method. Watch it group print jobs step by step.
		</p>
		<KMeansStepper />
		<p>
			Nobody told the model which jobs are drafts. It found the groups itself; people then give them
			names.
		</p>
	</Section>

	<Section id="anomaly-detection" title="Anomaly detection">
		<p>
			<Term id="anomaly-detection" text="Anomaly detection" /> learns what normal looks like and flags
			readings that are not. The simplest rule flags readings far from the average. An Isolation Forest
			is a more advanced method.
		</p>
		<AnomalySlider />
		<p>
			Too sensitive, and normal readings raise false alarms. Not sensitive enough, and real faults
			slip through. It is the same trade-off as precision and recall.
		</p>
	</Section>

	<Section id="fitting" title="Underfitting and overfitting">
		<p>
			A model can learn too little or too much. <Term id="underfitting" text="Underfitting" /> means it
			is too simple to catch the pattern. <Term id="overfitting" text="Overfitting" /> means it learned
			the noise in its training data too.
		</p>
		<FitDegree />
		<Callout kind="tip" title="Think of students">
			<p>
				A student who memorises past papers word for word is overfitting. One who learned a single
				formula for everything is underfitting.
			</p>
		</Callout>
	</Section>

	<Section id="algorithms" title="Common algorithms">
		<p>The Python library scikit-learn provides all of these with almost the same code.</p>
		<ul class="algorithms">
			{#each algorithms as a (a.name)}
				<li class="glass">
					<div class="algo-head">
						<h3>{a.name}</h3>
						<p class="tags">
							{#each a.tasks as t (t)}<TaskTag type={t} />{/each}
						</p>
					</div>
					<p>{a.what}</p>
					<p class="example"><strong>Example:</strong> {a.example}</p>
				</li>
			{/each}
		</ul>
	</Section>

	<Section id="key-points" title="Key points" icon={ListChecks}>
		<KeyPoints
			points={[
				'A model learns by making a guess, measuring the error and adjusting itself to reduce that error.',
				'Regression predicts a number; classification predicts a category.',
				'Clustering finds groups in data without labels; anomaly detection flags the readings that do not fit.',
				'An underfit model is too simple to see the pattern; an overfit model memorises the training data.',
				'Judge a model on test data it has never seen, not on its training data.',
				'Many algorithms exist, such as linear regression, decision trees and k-means; each fits a different kind of task.'
			]}
		/>
	</Section>

	<Section id="quiz" title="Check what you learned" icon={ClipboardCheck}>
		<p>Six short questions. Your answers stay in this browser.</p>
		<QuizSet questions={modelsQuiz} {sectionTitles} />
	</Section>
</Page>

<style>
	.strip {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.strip > li {
		display: grid;
	}
	.table-wrap {
		overflow-x: auto;
		max-inline-size: 100%;
	}
	.houses {
		inline-size: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	.houses caption {
		padding: var(--space-3) var(--space-4);
		text-align: start;
		font-weight: 800;
		color: var(--ink-strong);
	}
	.houses th,
	.houses td {
		padding: var(--space-2) var(--space-4);
		border-block-start: 1px solid var(--line);
		text-align: end;
	}
	.houses th:first-child {
		text-align: start;
	}
	.houses thead th {
		background: var(--primary-soft);
		font-family: var(--font-heading);
		font-weight: 600;
	}
	.metrics {
		--grid-min: 12rem;
		margin: 0;
	}
	.metrics > div {
		display: grid;
		align-content: start;
		gap: var(--space-1);
		padding: var(--space-4);
	}
	.metrics dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	.metrics dd {
		margin: 0;
		font-size: var(--step--1);
	}
	.metrics .value {
		font-family: var(--font-heading);
		font-size: var(--step-2);
		font-weight: 700;
		color: var(--ink-strong);
	}
	/* Algorithm cards, three to a row on wide screens, with the task tags at the top right. */
	.algorithms {
		display: grid;
		gap: var(--space-3);
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (width >= 60rem) {
		.algorithms {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.algorithms li {
		display: grid;
		align-content: start;
		gap: var(--space-2);
		padding: var(--space-4);
		font-size: var(--step--1);
	}
	/* Tags on their own line at the top right, then the name. */
	.algo-head {
		display: grid;
		gap: var(--space-2);
	}
	.algorithms h3 {
		font-size: var(--step-0);
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--space-1);
		order: -1;
	}
</style>
