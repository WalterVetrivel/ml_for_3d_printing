<script lang="ts">
	import { pageHref } from '#lib/paths.ts';

	/** A link to a section of another page of the site, such as "Read more about regression". */
	type Props = { path: string; section: string; text: string };
	let { path, section, text }: Props = $props();
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
<a href="{pageHref(path)}#{section}">{text}</a>
