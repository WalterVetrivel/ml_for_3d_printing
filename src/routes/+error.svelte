<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { siteName } from '#lib/content/pages.ts';
</script>

<svelte:head>
	<title>Page not found · {siteName}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1>{page.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
<p>
	{page.status === 404
		? 'We could not find this page. It may have moved.'
		: 'This page could not be shown.'}
</p>
<p><a href={resolve('/')}>Go to the home page</a></p>
