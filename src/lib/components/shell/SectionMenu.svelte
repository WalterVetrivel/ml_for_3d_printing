<script lang="ts" module>
	/** `separator` draws a line before the link, to set apart a group such as the review. */
	export type SectionLink = { id: string; title: string; separator?: boolean };
</script>

<script lang="ts">
	import List from '@lucide/svelte/icons/list';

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

{#snippet list(onclick?: (event: MouseEvent) => void)}
	<ol>
		{#each sections as section (section.id)}
			<li class={[section.separator && 'separated']}>
				<a href="#{section.id}" {onclick}>{section.title}</a>
			</li>
		{/each}
	</ol>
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
			On this page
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
	/* A thin line sets apart the review at the end of the page. */
	.separated {
		margin-block-start: var(--space-2);
		padding-block-start: var(--space-2);
		border-block-start: 1px solid var(--line);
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

	.menu {
		inline-size: min(20rem, calc(100vw - 2rem));
		padding: var(--space-3);
		box-shadow: var(--shadow-raised);
		color: var(--ink);
	}
	@supports (position-area: block-end) {
		.menu {
			inset: auto;
			margin: var(--space-2) 0 0;
			position-area: block-end span-inline-end;
			position-try-fallbacks: flip-block, flip-inline;
		}
	}
	@supports not (position-area: block-end) {
		.menu {
			position: fixed;
			inset: auto var(--space-4) var(--space-4) var(--space-4);
			inline-size: auto;
			margin: 0;
		}
	}
</style>
