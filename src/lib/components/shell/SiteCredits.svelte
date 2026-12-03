<script lang="ts">
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import { GITHUB, LINKEDIN } from '#lib/content/resources.ts';

	/** Who made the site, at the bottom of the left page menu. */
</script>

<div class="credits">
	<p class="made">Made by</p>
	<p class="name">Walter Vetrivel S</p>
	<p class="role">Assistant Professor, CSE<br />Knowledge Institute of Technology, Salem</p>
	<p class="links">
		<ExternalLink href={LINKEDIN}>LinkedIn</ExternalLink>
		<ExternalLink href={GITHUB}>GitHub</ExternalLink>
	</p>
</div>

<style>
	.credits {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-3);
		border-radius: var(--radius);
		background: var(--tone-navy-soft);
		font-size: var(--step--1);
		line-height: 1.4;
	}
	.made {
		color: var(--muted);
	}
	.name {
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
	}
	.role {
		color: var(--ink);
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
		margin-block-start: var(--space-1);
		font-weight: 700;
	}
</style>
