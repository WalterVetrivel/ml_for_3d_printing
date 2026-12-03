<script lang="ts" module>
	import type { Component } from 'svelte';

	/**
	 * A link in the page menu. Links marked `revise` (the key points and the quiz) are listed in
	 * their own "Revise" group after the "Learn" group. `icon` is shown before the title.
	 */
	export type SectionLink = { id: string; title: string; revise?: boolean; icon?: Component };
</script>

<script lang="ts">
	import List from '@lucide/svelte/icons/list';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import GraduationCap from '@lucide/svelte/icons/graduation-cap';

	let { sections, variant }: { sections: SectionLink[]; variant: 'wide' | 'narrow' } = $props();

	const id = $props.id();

	/**
	 * Highlights the link of the section in view. Where scroll-target-group works, CSS does the
	 * highlight and we only copy it to aria-current when scrolling stops. Elsewhere an
	 * IntersectionObserver sets a .target-current class and aria-current.
	 */
	function scrollspy(root: HTMLElement) {
		const links = () => [...root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];

		if (CSS.supports('scroll-target-group: auto')) {
			const sync = () => {
				for (const link of links()) {
					link.setAttribute('aria-current', String(link.matches(':target-current')));
				}
			};
			sync();
			document.addEventListener('scrollend', sync);
			return () => document.removeEventListener('scrollend', sync);
		}

		const mark = (current: string) => {
			for (const link of links()) {
				const active = link.hash === `#${current}`;
				link.classList.toggle('target-current', active);
				link.setAttribute('aria-current', String(active));
			}
		};
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) if (entry.isIntersecting) mark(entry.target.id);
			},
			{ rootMargin: '-45% 0px -50% 0px', threshold: 0 }
		);
		for (const section of sections) {
			const el = document.getElementById(section.id);
			if (el) observer.observe(el);
		}
		return () => observer.disconnect();
	}

	function closeMenu(event: MouseEvent) {
		const menu = (event.currentTarget as HTMLElement).closest<HTMLElement>('[popover]');
		if (menu?.matches(':popover-open')) menu.hidePopover();
	}
</script>

{#snippet links(items: SectionLink[], onclick?: (event: MouseEvent) => void)}
	<ol>
		{#each items as section (section.id)}
			{@const Icon = section.icon}
			<li>
				<a href="#{section.id}" {onclick}>
					{#if Icon}<Icon aria-hidden="true" size={16} />{/if}
					{section.title}
				</a>
			</li>
		{/each}
	</ol>
{/snippet}

{#snippet list(onclick?: (event: MouseEvent) => void)}
	{@const learn = sections.filter((s) => !s.revise)}
	{@const revise = sections.filter((s) => s.revise)}
	{#if revise.length === 0}
		{@render links(learn, onclick)}
	{:else}
		<div class="group group-learn">
			<p class="group-label" id="{id}-{onclick ? 'm' : 'w'}-learn">
				<BookOpen aria-hidden="true" size={14} /> Learn
			</p>
			<div role="group" aria-labelledby="{id}-{onclick ? 'm' : 'w'}-learn">
				{@render links(learn, onclick)}
			</div>
		</div>
		<div class="group group-revise">
			<p class="group-label" id="{id}-{onclick ? 'm' : 'w'}-revise">
				<GraduationCap aria-hidden="true" size={14} /> Revise
			</p>
			<div role="group" aria-labelledby="{id}-{onclick ? 'm' : 'w'}-revise">
				{@render links(revise, onclick)}
			</div>
		</div>
	{/if}
{/snippet}

{#if sections.length > 0 && variant === 'wide'}
	<nav class="section-nav wide" aria-labelledby="{id}-label" {@attach scrollspy}>
		<p id="{id}-label" class="label">On this page</p>
		{@render list()}
	</nav>
{:else if sections.length > 0}
	<div class="narrow">
		<button type="button" class="button button-secondary button-small" popovertarget="{id}-menu">
			<List aria-hidden="true" size={18} />
			<span class="toggle-text">On this page</span>
		</button>
		<nav
			id="{id}-menu"
			popover="auto"
			class="section-nav menu glass"
			aria-label="On this page"
			{@attach scrollspy}
		>
			{@render list(closeMenu)}
		</nav>
	</div>
{/if}

<style>
	.section-nav {
		scroll-target-group: auto;
	}
	.label {
		margin-block-end: var(--space-2);
		font-family: var(--font-heading);
		font-weight: 600;
		font-size: var(--step--1);
		color: var(--ink-strong);
	}
	ol {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
		border-inline-start: 1px solid var(--line);
	}
	/* Two groups, each in its own colour: Learn for the lesson, Revise for the review. */
	.group {
		--group: var(--primary);
		display: grid;
		gap: var(--space-1);
	}
	.group + .group {
		margin-block-start: var(--space-3);
		padding-block-start: var(--space-3);
		border-block-start: 1px solid var(--line);
	}
	.group-learn {
		--group: var(--tone-sky);
	}
	.group-revise {
		--group: var(--tone-green);
	}
	.group-label {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--group);
	}
	.group ol {
		border-inline-start-color: color-mix(in srgb, var(--group) 35%, transparent);
	}
	.group a:is(:target-current, :global(.target-current)) {
		color: var(--group);
	}
	.group a:is(:target-current, :global(.target-current))::before {
		border-inline-start-color: var(--group);
	}
	a :global(svg) {
		display: inline;
		margin-inline-end: 0.25em;
		vertical-align: -0.15em;
	}
	a {
		position: relative;
		display: block;
		padding: var(--space-1) var(--space-3);
		color: var(--muted);
		font-size: var(--step--1);
		text-decoration: none;
		transition: color var(--dur-fast) var(--ease);
	}
	a:hover {
		color: var(--ink-strong);
	}
	/* Shown by colour, weight and a bar, so it does not rely on colour alone. */
	a:is(:target-current, :global(.target-current)) {
		color: var(--primary);
		font-weight: 800;
	}
	a:is(:target-current, :global(.target-current))::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: -1px;
		border-inline-start: 3px solid var(--primary);
	}

	.wide {
		position: sticky;
		inset-block-start: calc(var(--topbar-height) + var(--space-5));
		max-block-size: calc(100svh - var(--topbar-height) - var(--space-7));
		overflow-y: auto;
	}

	/* On narrower screens the menu button floats at the bottom right, just above Back to top. */
	.narrow .button {
		position: fixed;
		inset-block-end: calc(var(--space-4) + 3rem + var(--space-2));
		inset-inline-end: var(--space-4);
		z-index: 9;
		box-shadow: var(--shadow-raised);
		background: var(--glass-solid);
	}
	@media (width < 40rem) {
		.toggle-text {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		.narrow .button {
			justify-content: center;
			inline-size: 3rem;
			block-size: 3rem;
			padding: 0;
		}
	}
	.menu {
		inline-size: min(20rem, calc(100vw - 2rem));
		max-block-size: calc(100svh - 10rem);
		overflow-y: auto;
		padding: var(--space-3);
		box-shadow: var(--shadow-raised);
		color: var(--ink);
	}
	@supports (position-area: block-start) {
		.menu {
			inset: auto;
			margin: 0 0 var(--space-2);
			position-area: block-start span-inline-start;
			position-try-fallbacks: flip-block;
		}
	}
	@supports not (position-area: block-start) {
		.menu {
			position: fixed;
			inset: auto var(--space-4) calc(var(--space-4) + 6.5rem) auto;
			margin: 0;
		}
	}
</style>
