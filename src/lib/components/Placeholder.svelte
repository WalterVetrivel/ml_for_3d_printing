<script lang="ts">
	import { siteName, type PageLink } from '#lib/content/pages.ts';

	let { link, noindex = false }: { link: PageLink; noindex?: boolean } = $props();
</script>

<svelte:head>
	<title>{link.path === '' ? siteName : `${link.title} · ${siteName}`}</title>
	<meta name="description" content={link.description} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{/if}
</svelte:head>

<h1>{link.title}</h1>
<p>{link.description}</p>
<p>This page is being built. Its content will arrive in a later phase.</p>
