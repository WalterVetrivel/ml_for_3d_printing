<script lang="ts">
	/**
	 * Three nested rings: AI, machine learning and deep learning (deck slide 5). Each ring is a
	 * button. Pointing at it, focusing it or tapping it shows its definition and an example.
	 */
	const rings = [
		{
			id: 'ai',
			name: 'Artificial intelligence',
			short: 'AI',
			definition: 'Machines doing tasks that need human intelligence.',
			example: 'A chess engine, or a map app planning a route.'
		},
		{
			id: 'ml',
			name: 'Machine learning',
			short: 'ML',
			definition: 'AI that learns patterns from data instead of hand-written rules.',
			example: 'A spam filter that learns from emails marked spam or not spam.'
		},
		{
			id: 'dl',
			name: 'Deep learning',
			short: 'Deep learning',
			definition: 'Machine learning with neural networks that have many layers.',
			example: 'Face unlock on a phone, or speech-to-text.'
		}
	] as const;

	const id = $props.id();
	let selected = $state<(typeof rings)[number]['id']>('ml');
	let current = $derived(rings.find((r) => r.id === selected) ?? rings[1]);

	function hover(event: PointerEvent, ringId: typeof selected) {
		if (event.pointerType === 'mouse') selected = ringId;
	}
</script>

<div class="ai-rings">
	<div class="rings" role="group" aria-label="AI, machine learning and deep learning">
		{#each rings as ring, i (ring.id)}
			<button
				type="button"
				class="ring ring-{i}"
				aria-pressed={selected === ring.id}
				aria-controls="{id}-info"
				onclick={() => (selected = ring.id)}
				onfocus={() => (selected = ring.id)}
				onpointerenter={(e) => hover(e, ring.id)}
			>
				<span>{ring.name}</span>
			</button>
		{/each}
	</div>
	<div class="info glass" id="{id}-info" aria-live="polite">
		<h3>{current.name}</h3>
		<p>{current.definition}</p>
		<p><strong>Example:</strong> {current.example}</p>
	</div>
</div>

<style>
	.ai-rings {
		display: grid;
		gap: var(--space-5);
		align-items: center;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
	}
	.rings {
		position: relative;
		inline-size: min(100%, 22rem);
		aspect-ratio: 1;
		margin-inline: auto;
	}
	.ring {
		position: absolute;
		display: flex;
		justify-content: center;
		padding: 0;
		border: 2px solid var(--ink-strong);
		border-radius: 50%;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: var(--step--1);
		color: var(--ink-strong);
		transition:
			background-color var(--dur-fast) var(--ease),
			border-color var(--dur-fast) var(--ease),
			scale var(--dur-fast) var(--ease);
	}
	.ring span {
		max-inline-size: 9rem;
		line-height: 1.2;
		text-align: center;
	}
	.ring-0 {
		inset: 0;
		padding-block-start: 9%;
		background: var(--surface);
	}
	.ring-1 {
		inset: 20%;
		padding-block-start: 10%;
		background: var(--primary-soft);
	}
	.ring-2 {
		inset: 40%;
		align-items: center;
		background: var(--accent-soft);
	}
	.ring-2 span {
		font-size: 0.8125rem;
	}
	/* Selected: thicker outline and a filled tint, not colour alone. */
	.ring[aria-pressed='true'] {
		border-width: 4px;
		border-color: var(--primary);
		color: var(--primary);
	}
	.ring-2[aria-pressed='true'] {
		border-color: var(--accent-text);
		color: var(--accent-text);
	}
	.ring:active {
		scale: var(--press);
	}
	.ring:focus-visible {
		outline-offset: 4px;
	}
	.info {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-5);
	}
	.info h3 {
		font-size: var(--step-1);
	}
</style>
