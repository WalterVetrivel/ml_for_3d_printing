<script lang="ts">
	import { onMount } from 'svelte';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import Send from '@lucide/svelte/icons/send';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { loadAnswer, saveAnswer } from '#lib/quiz.ts';

	/** One multiple-choice question. The chosen answer is saved in this browser only. */
	type Option = { text: string; correct?: boolean; explain: string };
	type Props = {
		id: string;
		question: string;
		options: Option[];
		/** Shown before the question, for example "2." in a set. */
		number?: string;
		/** A link back to the section the question is about. */
		section?: { href: string; title: string };
		/** Called with true, false, or null when the answer is cleared. */
		onresult?: (correct: boolean | null) => void;
		/** Drops the card look, for questions shown together inside one card. */
		bare?: boolean;
	};
	let { id, question, options, number, section, onresult, bare = false }: Props = $props();
	const uid = $props.id();

	let choice = $state<number | null>(null);
	let checked = $state<number | null>(null);
	let result = $derived(checked === null ? null : options[checked]);

	onMount(() => {
		const saved = loadAnswer(id, options.length);
		if (saved !== null) {
			choice = saved;
			checked = saved;
			onresult?.(options[saved].correct === true);
		}
	});

	function check(event: SubmitEvent) {
		event.preventDefault();
		if (choice === null) return;
		checked = choice;
		saveAnswer(id, choice);
		onresult?.(options[choice].correct === true);
	}

	function reset() {
		choice = null;
		checked = null;
		saveAnswer(id, null);
		onresult?.(null);
	}
</script>

<form class={['quiz', !bare && 'glass', bare && 'bare']} onsubmit={check} aria-labelledby="{uid}-q">
	<fieldset>
		<legend id="{uid}-q">
			{#if number}<span class="number">{number}</span>{/if}
			{question}
		</legend>
		{#each options as option, i (i)}
			<label class:chosen={choice === i}>
				<input type="radio" name="{uid}-answer" value={i} bind:group={choice} />
				<span>{option.text}</span>
			</label>
		{/each}
	</fieldset>
	<div class="actions">
		<button type="submit" class="button button-primary" aria-disabled={choice === null}>
			<Send aria-hidden="true" size={18} /> Check answer
		</button>
		{#if checked !== null}
			<button type="button" class="button button-ghost" onclick={reset}>
				<RotateCcw aria-hidden="true" size={18} /> Try again
			</button>
		{/if}
	</div>
	<div class="feedback" role="status">
		{#if result}
			<div class={['result', result.correct ? 'right' : 'wrong']}>
				{#if result.correct}
					<CircleCheck aria-hidden="true" size={22} />
					<p><strong>Correct.</strong> {result.explain}</p>
				{:else}
					<CircleX aria-hidden="true" size={22} />
					<p><strong>Not quite.</strong> {result.explain}</p>
				{/if}
				{#if section}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a link to a section of this page -->
					<p class="more"><a href={section.href}>Read the section: {section.title}</a></p>
				{/if}
			</div>
		{/if}
	</div>
</form>

<style>
	.quiz {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-5);
	}
	.bare {
		padding: 0;
	}
	.number {
		margin-inline-end: var(--space-1);
		color: var(--primary);
	}
	.more {
		grid-column: 2;
		font-size: var(--step--1);
	}
	fieldset {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		margin-block-end: var(--space-3);
		padding: 0;
		font-weight: 800;
		font-size: var(--step-1);
		color: var(--ink-strong);
	}
	label {
		display: flex;
		align-items: start;
		gap: var(--space-3);
		padding: var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface);
		cursor: pointer;
		transition:
			border-color var(--dur-fast) var(--ease),
			background-color var(--dur-fast) var(--ease);
	}
	label:hover {
		border-color: var(--primary);
	}
	label.chosen {
		border-color: var(--primary);
		background: var(--primary-soft);
	}
	input {
		flex: none;
		inline-size: 1.125rem;
		block-size: 1.125rem;
		margin: 0.2rem 0 0;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.result {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius);
	}
	.right {
		background: var(--success-soft);
		color: var(--ink);
	}
	.right :global(svg) {
		color: var(--success);
	}
	.wrong {
		background: var(--danger-soft);
	}
	.wrong :global(svg) {
		color: var(--danger);
	}
	.result {
		transition: opacity var(--dur) var(--ease-out);
		@starting-style {
			opacity: 0;
		}
	}
</style>
