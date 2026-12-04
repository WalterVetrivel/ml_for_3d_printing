<script lang="ts">
	import type { Snippet } from 'svelte';
	import X from '@lucide/svelte/icons/x';

	/**
	 * A modal dialog with its own opening button. The browser handles focus, Escape and the
	 * inert page; clicking outside also closes it.
	 */
	type Props = {
		title: string;
		/** Content of the opening button. */
		trigger: Snippet;
		triggerClass?: string;
		/** Accessible name for the opening button when it has no visible text. */
		triggerLabel?: string;
		/** Short tooltip on the opening button, shown on hover and focus. */
		triggerTip?: string;
		/** A picture shown on its own panel above the title. */
		media?: Snippet;
		/** Puts the body on a white panel inset from the edges of the dialog. */
		panel?: boolean;
		children: Snippet;
	};
	let {
		title,
		trigger,
		triggerClass = 'button button-secondary',
		triggerLabel,
		triggerTip,
		media,
		panel = false,
		children
	}: Props = $props();
	const id = $props.id();
	let dialog: HTMLDialogElement;

	/** Light dismiss where closedby="any" is not supported (Safari). */
	function lightDismiss(el: HTMLDialogElement) {
		if ('closedBy' in HTMLDialogElement.prototype) return;
		const outside = (e: PointerEvent) => {
			const r = el.getBoundingClientRect();
			return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
		};
		let pressedOutside = false;
		const down = (e: PointerEvent) => (pressedOutside = outside(e));
		const up = (e: PointerEvent) => {
			if (pressedOutside && outside(e)) el.close();
		};
		el.addEventListener('pointerdown', down);
		el.addEventListener('pointerup', up);
		return () => {
			el.removeEventListener('pointerdown', down);
			el.removeEventListener('pointerup', up);
		};
	}
</script>

<button
	type="button"
	class={triggerClass}
	aria-label={triggerLabel}
	interestfor={triggerTip ? `${id}-tip` : undefined}
	onclick={() => dialog.showModal()}
>
	{@render trigger()}
</button>
{#if triggerTip}<span id="{id}-tip" popover="hint" class="tooltip">{triggerTip}</span>{/if}

<dialog
	bind:this={dialog}
	class={['modal glass', panel && 'with-panel']}
	aria-labelledby="{id}-title"
	closedby="any"
	{@attach lightDismiss}
>
	<div class={['head', media && 'over-media']}>
		{#if media}<div class="media">{@render media()}</div>{/if}
		<h1 id="{id}-title">{title}</h1>
		<form method="dialog">
			<!-- svelte-ignore a11y_autofocus -->
			<button type="submit" class="icon-button" aria-label="Close" autofocus>
				<X aria-hidden="true" size={22} />
			</button>
		</form>
	</div>
	<div class="body">
		<div class={['prose', panel && 'panel']}>
			{@render children()}
		</div>
	</div>
</dialog>

<style>
	.modal {
		inline-size: min(40rem, calc(100vw - 2rem));
		max-block-size: min(46rem, calc(100svh - 2rem));
		padding: 0;
		color: var(--ink);
		background: var(--glass-solid);
		box-shadow: var(--shadow-raised);
		overflow: auto;
	}
	.modal[open] {
		display: grid;
		grid-template-rows: auto 1fr;
	}
	.modal::backdrop {
		background: rgb(8 12 30 / 0.45);
		backdrop-filter: blur(2px);
	}
	.head {
		position: sticky;
		inset-block-start: 0;
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-4) var(--space-2) var(--space-5);
		background: var(--glass-solid);
	}
	h1 {
		font-size: var(--step-2);
		padding-block-start: var(--space-1);
	}
	/* The same gradient underline as the section headings. */
	h1::after {
		content: '';
		display: block;
		inline-size: 3rem;
		block-size: 3px;
		margin-block-start: var(--space-2);
		border-radius: 2px;
		background: var(--brand-gradient);
	}
	/* With a panel: a tinted dialog, and the body on a white panel inset from its edges. */
	.with-panel,
	.with-panel .head {
		background: light-dark(#eef2f9, var(--night-850));
	}
	.panel {
		padding: var(--space-4) var(--space-5);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: light-dark(#fff, var(--glass-solid));
	}
	/* With a picture: the picture on a light panel inset from the edges, the title below it. */
	.head.over-media {
		position: static;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		padding: var(--space-4) var(--space-4) var(--space-2) var(--space-5);
	}
	.media {
		grid-column: 1 / -1;
		grid-row: 1;
		margin-inline-start: calc(var(--space-4) - var(--space-5));
		margin-block-end: var(--space-3);
		padding: var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: light-dark(#fff, var(--night-900));
	}
	.media > :global(svg) {
		max-block-size: 13rem;
	}
	.over-media form {
		grid-column: 2;
		grid-row: 1;
		align-self: start;
		margin: var(--space-2);
	}
	form {
		margin: 0;
	}
	.body {
		padding: 0 var(--space-5) var(--space-5);
	}

	/* Enter and leave: fade, plus a small rise when motion is allowed. */
	.modal,
	.modal::backdrop {
		transition:
			opacity var(--dur) var(--ease-out),
			translate var(--dur) var(--ease-out),
			display var(--dur) allow-discrete,
			overlay var(--dur) allow-discrete;
	}
	.modal:not([open]),
	.modal:not([open])::backdrop {
		opacity: 0;
	}
	.modal:not([open]) {
		translate: 0 calc(12px * var(--move));
	}
	@starting-style {
		.modal[open],
		.modal[open]::backdrop {
			opacity: 0;
		}
		.modal[open] {
			translate: 0 calc(12px * var(--move));
		}
	}
</style>
