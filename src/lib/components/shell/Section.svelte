<script lang="ts">
	import type { Snippet } from 'svelte';

	let { id, title, children }: { id: string; title: string; children: Snippet } = $props();
</script>

<!-- tabindex="-1" lets the section take focus after a jump from the section menu. -->
<section {id} tabindex="-1" aria-labelledby="{id}-heading" class="page-section">
	<h2 id="{id}-heading">{title}</h2>
	<div class="section-body">
		{@render children()}
	</div>
</section>

<style>
	.page-section {
		display: grid;
		gap: var(--space-4);
		scroll-margin-block-start: calc(var(--topbar-height) + var(--space-4));
	}
	.section-body {
		display: grid;
		gap: var(--space-4);
		min-inline-size: 0;
	}
	.page-section:focus {
		outline: none;
	}
</style>
