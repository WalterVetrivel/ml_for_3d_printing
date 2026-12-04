<script lang="ts" generics="T extends { id: string; label: string }">
	import type { Snippet } from 'svelte';

	/**
	 * Tabs for switching between views of the same content. Arrow keys move between tabs
	 * (focusgroup, polyfilled where missing) and selection follows focus. Hidden panels use
	 * hidden="until-found", so find-in-page can still reach their text.
	 */
	type Props = {
		label: string;
		tabs: T[];
		selected?: string;
		/** Keeps the tab row in view under the top bar while the panel scrolls. */
		sticky?: boolean;
		panel: Snippet<[T]>;
	};
	let { label, tabs, selected = $bindable(tabs[0]?.id), sticky = false, panel }: Props = $props();
	const id = $props.id();

	function setup(list: HTMLElement) {
		if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
			void import('@microsoft/focusgroup-polyfill/shadowless').then(({ polyfill }) =>
				polyfill(list)
			);
		}
	}

	function select(tabId: string) {
		selected = tabId;
	}
</script>

<div class="tabs">
	<div
		class={['tablist', sticky && 'sticky']}
		role="tablist"
		focusgroup="tablist nomemory"
		aria-label={label}
		{@attach setup}
	>
		{#each tabs as tab (tab.id)}
			<button
				type="button"
				role="tab"
				id="{id}-{tab.id}-tab"
				aria-selected={selected === tab.id}
				focusgroupstart={selected === tab.id}
				onclick={() => select(tab.id)}
				onfocus={() => select(tab.id)}
			>
				{tab.label}
			</button>
		{/each}
	</div>
	<div class="panels">
		{#each tabs as tab (tab.id)}
			<div
				role="tabpanel"
				id="{id}-{tab.id}-panel"
				aria-labelledby="{id}-{tab.id}-tab"
				hidden={selected === tab.id ? undefined : 'until-found'}
				tabindex={selected === tab.id ? 0 : undefined}
				onbeforematch={() => select(tab.id)}
			>
				<div class="panel-inner">{@render panel(tab)}</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.tablist {
		display: flex;
		gap: var(--space-1);
		overflow-x: auto;
		border-block-end: 1px solid var(--line);
		scrollbar-width: thin;
	}
	/* A solid bar, so the panel does not show through as it scrolls under. */
	.tablist.sticky {
		position: sticky;
		inset-block-start: var(--topbar-height);
		z-index: 3;
		background: var(--glass-solid);
		box-shadow: 0 6px 8px -8px rgb(0 0 0 / 0.25);
	}
	[role='tab'] {
		position: relative;
		flex: none;
		min-block-size: 2.75rem;
		padding: var(--space-2) var(--space-4);
		border: 0;
		border-radius: var(--radius) var(--radius) 0 0;
		background: transparent;
		color: var(--muted);
		font-family: var(--font-heading);
		font-weight: 500;
		transition:
			background-color var(--dur-fast) var(--ease),
			color var(--dur-fast) var(--ease);
	}
	[role='tab']:hover {
		background: var(--primary-soft);
		color: var(--ink-strong);
	}
	/* Selected: colour plus an underline drawn with a border, which survives forced colours. */
	[role='tab'][aria-selected='true'] {
		color: var(--primary);
		&::after {
			content: '';
			position: absolute;
			inset: auto 0 0;
			border-block-end: 3px solid var(--primary);
		}
	}
	[role='tab']:focus-visible {
		outline-offset: -3px;
	}
	/* All panels share one grid cell, so hidden panels add no gaps. */
	.panels {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	[role='tabpanel'] {
		grid-area: 1 / 1;
		/* Lets wide content, such as a table, scroll inside the panel instead of widening the page. */
		min-inline-size: 0;
	}
	/* A hidden panel stretches over the shown one in the shared cell; let clicks pass through. */
	[role='tabpanel'][hidden] {
		pointer-events: none;
	}
	.panel-inner {
		padding-block: var(--space-4);
	}
</style>
