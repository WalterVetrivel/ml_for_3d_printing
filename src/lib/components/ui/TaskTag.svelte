<script lang="ts">
	import { typeNames, type AppType } from '#lib/content/applications.ts';

	/**
	 * A small coloured tag for a kind of ML task. Each kind has its own colour, and the tag always
	 * shows the name too, so it never relies on colour alone.
	 */
	let { type }: { type: AppType } = $props();
</script>

<span class="tag tag-{type}"><span class="visually-hidden">Task: </span>{typeNames[type]}</span>

<style>
	.tag {
		--tone: var(--tone-navy);
		--tone-soft: var(--tone-navy-soft);
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0.125rem var(--space-2);
		border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
		border-radius: 999px;
		background: var(--tone-soft);
		color: var(--tone);
		font-size: 0.8125rem;
		font-weight: 700;
		line-height: 1.5;
		white-space: nowrap;
	}
	.tag::before {
		content: '';
		inline-size: 0.5rem;
		block-size: 0.5rem;
		border-radius: 50%;
		background: currentColor;
	}
	.tag-classification {
		--tone: var(--tone-sky);
		--tone-soft: var(--tone-sky-soft);
	}
	.tag-regression {
		--tone: var(--tone-green);
		--tone-soft: var(--tone-green-soft);
	}
	.tag-clustering {
		--tone: var(--tone-purple);
		--tone-soft: var(--tone-purple-soft);
	}
	.tag-anomaly {
		--tone: var(--tone-orange);
		--tone-soft: var(--tone-orange-soft);
	}
</style>
