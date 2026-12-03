<script lang="ts">
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import Page from '#lib/components/shell/Page.svelte';
	import Section from '#lib/components/shell/Section.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { glossary } from '#lib/content/glossary.ts';
	import { DRIVE_FOLDER, labs, learning, papers } from '#lib/content/resources.ts';

	const link = pages[5];
	const sections = [
		{ id: 'labs', title: 'Lab notebooks and slides' },
		{ id: 'reading', title: 'Further reading' },
		{ id: 'glossary', title: 'Glossary' }
	];

	const terms = Object.entries(glossary)
		.map(([id, entry]) => ({ id, ...entry }))
		.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
	const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
</script>

<Page {link} {sections}>
	{#snippet lead()}
		<p>
			The lab notebooks and slides from the session, papers and courses to read next, and every term
			used on this site.
		</p>
	{/snippet}

	<Section id="labs" title="Lab notebooks and slides">
		<p>
			The labs run in Google Colab, so you only need a browser and a Google account. Open the shared
			folder, then save your own copy of a notebook before you change it.
		</p>
		<div class="folder glass">
			<FolderOpen aria-hidden="true" size={28} />
			<p>
				<strong>One shared folder</strong> holds the lab notebooks, the lab manual, the extra material
				and the slide deck.
			</p>
			<LinkButton href={DRIVE_FOLDER} external>Open the folder</LinkButton>
		</div>
		<div class="labs grid-auto">
			{#each labs as lab (lab.id)}
				<GlassCard title="{lab.name}: {lab.title}">
					<p>{lab.summary}</p>
					<p class="meta">
						Data: {lab.data}{#if lab.outcome}<br />Learning outcome {lab.outcome}{/if}
					</p>
					{#snippet footer()}
						<Modal
							title="{lab.name}: {lab.title}"
							triggerClass="button button-secondary button-small"
						>
							{#snippet trigger()}What you will do{/snippet}
							<ol>
								{#each lab.steps as step (step)}
									<li>{step}</li>
								{/each}
							</ol>
							<p>Data: {lab.data}. All of it is simulated.</p>
							<p><ExternalLink href={DRIVE_FOLDER}>Open the shared folder</ExternalLink></p>
						</Modal>
					{/snippet}
				</GlassCard>
			{/each}
		</div>
	</Section>

	<Section id="reading" title="Further reading">
		<h3>Papers from the case studies</h3>
		<ul class="reading">
			{#each papers as r (r.url)}
				<li>
					<ExternalLink href={r.url}>{r.title}</ExternalLink>
					<span class="source">{r.source}</span>
					<span>{r.note}</span>
				</li>
			{/each}
		</ul>
		<h3>Tools and beginner courses</h3>
		<ul class="reading">
			{#each learning as r (r.url)}
				<li>
					<ExternalLink href={r.url}>{r.title}</ExternalLink>
					<span class="source">{r.source}</span>
					<span>{r.note}</span>
				</li>
			{/each}
		</ul>
	</Section>

	<Section id="glossary" title="Glossary">
		<p>The {terms.length} terms this site uses, in A to Z order.</p>
		<dl class="glossary">
			{#each terms as t (t.id)}
				<div id="term-{t.id}">
					<dt>{capital(t.term)}</dt>
					<dd>{t.definition}</dd>
				</div>
			{/each}
		</dl>
	</Section>
</Page>

<style>
	.folder {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: var(--space-3) var(--space-4);
		padding: var(--space-5);
		color: var(--primary);
	}
	.folder p {
		color: var(--ink);
	}
	.folder :global(.button) {
		grid-column: 1 / -1;
		justify-self: start;
	}
	@media (width >= 40rem) {
		.folder {
			grid-template-columns: auto 1fr auto;
		}
		.folder :global(.button) {
			grid-column: auto;
		}
	}
	.meta {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.reading {
		display: grid;
		gap: var(--space-4);
		padding: 0;
		list-style: none;
	}
	.reading li {
		display: grid;
		gap: var(--space-1);
	}
	.reading :global(a) {
		font-weight: 700;
	}
	.source {
		color: var(--muted);
		font-size: var(--step--1);
	}
	.glossary {
		display: grid;
		gap: var(--space-3);
		margin: 0;
	}
	.glossary div {
		padding-block-end: var(--space-3);
		border-block-end: 1px solid var(--line);
	}
	dt {
		font-weight: 700;
		color: var(--ink-strong);
	}
	dd {
		margin: 0;
	}
</style>
