<script lang="ts">
	import GlossaryTerm from './GlossaryTerm.svelte';
	import { glossary, type GlossaryId } from '#lib/content/glossary.ts';

	/**
	 * A glossary term with its definition from glossary.ts. Use it for the first time a term
	 * appears on a page. `text` changes the words shown, for example a plural.
	 */
	let { id, text }: { id: GlossaryId; text?: string } = $props();
	let entry = $derived(glossary[id]);
</script>

<GlossaryTerm term={text ?? entry.term}>{entry.definition}</GlossaryTerm>
