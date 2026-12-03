<script lang="ts">
	import type { PageLink } from '#lib/content/pages.ts';
	import Page from '#lib/components/shell/Page.svelte';

	let { link, noindex = false }: { link: PageLink; noindex?: boolean } = $props();
</script>

<Page {link} {noindex}>
	{#snippet lead()}
		<p>{link.description}</p>
	{/snippet}
	<p>This page is being built. Its content will arrive in a later phase.</p>
</Page>
