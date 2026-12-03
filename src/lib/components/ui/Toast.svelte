<script lang="ts">
	import Info from '@lucide/svelte/icons/info';

	/**
	 * A short message at the bottom of the screen that hides itself after a few seconds. It shows
	 * in the top layer (a manual popover), so no card or glass effect can clip it. Screen readers
	 * hear the same message through a status region that is always in the page.
	 */
	type Props = { message: string; duration?: number };
	let { message, duration = 5000 }: Props = $props();

	let toast: HTMLElement;
	let timer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		if (!message || !toast) return;
		clearTimeout(timer);
		if (!toast.matches(':popover-open')) toast.showPopover();
		timer = setTimeout(() => toast.hidePopover(), duration);
		return () => clearTimeout(timer);
	});
</script>

<p class="visually-hidden" role="status">{message}</p>
<div class="toast glass" popover="manual" aria-hidden="true" bind:this={toast}>
	<Info size={20} />
	<span>{message}</span>
</div>

<style>
	.toast {
		position: fixed;
		inset: auto 0 var(--space-5);
		display: flex;
		align-items: start;
		gap: var(--space-3);
		inline-size: min(32rem, calc(100vw - 2rem));
		margin-inline: auto;
		padding: var(--space-3) var(--space-4);
		border-color: var(--glass-border);
		background: var(--glass-solid);
		box-shadow: var(--shadow-raised);
		color: var(--ink);
		font-size: var(--step--1);
		opacity: 1;
		translate: 0 0;
		transition:
			opacity calc(var(--dur) * var(--move)) var(--ease),
			translate calc(var(--dur) * var(--move)) var(--ease),
			display calc(var(--dur) * var(--move)),
			overlay calc(var(--dur) * var(--move));
		/* A separate property, so browsers that do not know it keep the transition above. */
		transition-behavior: allow-discrete;
	}
	.toast:not(:popover-open) {
		opacity: 0;
		translate: 0 1rem;
	}
	@starting-style {
		.toast:popover-open {
			opacity: 0;
			translate: 0 1rem;
		}
	}
	.toast :global(svg) {
		flex: none;
		margin-block-start: 0.1em;
		color: var(--tone-sky);
	}
</style>
