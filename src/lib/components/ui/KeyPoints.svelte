<script lang="ts">
	import CircleCheck from '@lucide/svelte/icons/circle-check';

	/** A short summary of a page as dot points, shown before its quiz. */
	let { points }: { points: string[] } = $props();
</script>

<ul class="key-points glass">
	{#each points as point (point)}
		<li>
			<CircleCheck aria-hidden="true" size={20} />
			<span>{point}</span>
		</li>
	{/each}
</ul>

<style>
	.key-points {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: var(--space-5);
		list-style: none;
	}
	li {
		display: flex;
		align-items: start;
		gap: var(--space-3);
	}
	li :global(svg) {
		flex: none;
		margin-block-start: 0.15em;
		color: var(--tone-green);
	}
</style>
