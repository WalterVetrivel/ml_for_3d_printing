<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '@lucide/svelte/icons/external-link';

	/** A text link to another site. It opens in a new tab, says so to screen readers, and shows an icon. */
	let { href, children }: { href: string; children: Snippet } = $props();
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a link to another site -->
<a {href} target="_blank" rel="noopener noreferrer" class="external">
	{@render children()}<Icon aria-hidden="true" size={14} /><span class="visually-hidden">
		(opens in a new tab)
	</span>
</a>

<style>
	.external :global(svg) {
		display: inline;
		margin-inline-start: 0.25em;
		vertical-align: -0.1em;
	}
</style>
