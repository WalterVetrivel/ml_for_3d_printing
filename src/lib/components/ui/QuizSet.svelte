<script lang="ts">
	import Quiz from './Quiz.svelte';
	import type { QuizQuestion } from '#lib/content/quizzes.ts';

	/** A set of questions with a running score. Answers are saved in this browser only. */
	type Props = { questions: QuizQuestion[]; sectionTitles?: Record<string, string> };
	let { questions, sectionTitles = {} }: Props = $props();

	let results = $state<Record<string, boolean | null>>({});
	let answered = $derived(Object.values(results).filter((r) => r !== null).length);
	let right = $derived(Object.values(results).filter((r) => r === true).length);
	let quizKey = $state(0);

	function reset() {
		for (const q of questions) {
			try {
				localStorage.removeItem(`quiz:${q.id}`);
			} catch {
				// Storage can be blocked; nothing to clear then.
			}
		}
		results = {};
		quizKey++;
	}
</script>

<div class="quiz-set">
	{#key quizKey}
		{#each questions as q, i (q.id)}
			<Quiz
				id={q.id}
				number="{i + 1}."
				question={q.question}
				options={q.options}
				section={q.section && sectionTitles[q.section]
					? { href: `#${q.section}`, title: sectionTitles[q.section] }
					: undefined}
				onresult={(r: boolean | null) => {
					results[q.id] = r;
				}}
			/>
		{/each}
	{/key}
	<div class="score glass">
		<p role="status">
			{#if answered === 0}
				Answer the questions above to see your score.
			{:else if answered < questions.length}
				{right} right so far, {answered} of {questions.length} answered.
			{:else}
				You got {right} of {questions.length} right.
			{/if}
		</p>
		{#if answered > 0}
			<button type="button" class="button button-secondary" onclick={reset}>
				Start the quiz again
			</button>
		{/if}
	</div>
</div>

<style>
	.quiz-set {
		display: grid;
		gap: var(--space-4);
	}
	.score {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
		font-weight: 700;
		color: var(--ink-strong);
	}
</style>
