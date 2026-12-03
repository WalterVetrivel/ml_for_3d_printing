<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Two views side by side, such as "Traditional program" and "Machine learning". */
	type Props = { leftTitle: string; rightTitle: string; left: Snippet; right: Snippet };
	let { leftTitle, rightTitle, left, right }: Props = $props();
</script>

<div class="pair">
	<section class="side glass" aria-label={leftTitle}>
		<h3>{leftTitle}</h3>
		<div class="body">{@render left()}</div>
	</section>
	<section class="side glass highlight" aria-label={rightTitle}>
		<h3>{rightTitle}</h3>
		<div class="body">{@render right()}</div>
	</section>
</div>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--space-4);
	}
	.side {
		display: grid;
		align-content: start;
		gap: var(--space-3);
		padding: var(--space-5);
	}
	.highlight {
		border-block-start: 3px solid var(--accent);
	}
	h3 {
		font-size: var(--step-1);
	}
	.body {
		display: grid;
		gap: var(--space-2);
	}
</style>
