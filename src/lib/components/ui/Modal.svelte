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
		children: Snippet;
	};
	let {
		title,
		trigger,
		triggerClass = 'button button-secondary',
		triggerLabel,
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
	onclick={() => dialog.showModal()}
>
	{@render trigger()}
</button>

<dialog
	bind:this={dialog}
	class="modal glass"
	aria-labelledby="{id}-title"
	closedby="any"
	{@attach lightDismiss}
>
	<div class="head">
		<h1 id="{id}-title">{title}</h1>
		<form method="dialog">
			<!-- svelte-ignore a11y_autofocus -->
			<button type="submit" class="icon-button" aria-label="Close" autofocus>
				<X aria-hidden="true" size={22} />
			</button>
		</form>
	</div>
	<div class="body prose">
		{@render children()}
	</div>
</dialog>

<style>
	.modal {
		inline-size: min(40rem, calc(100vw - 2rem));
		max-block-size: min(40rem, calc(100svh - 2rem));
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
