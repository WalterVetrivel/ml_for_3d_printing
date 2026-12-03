<script lang="ts">
	import MenuIcon from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import { afterNavigate } from '$app/navigation';
	import PageMenu from './PageMenu.svelte';

	const id = $props.id();
	let drawer: HTMLDialogElement;
	let scroller: HTMLDivElement;
	let sheet: HTMLElement;
	let expanded = $state(false);

	const nextFrames = () =>
		new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

	async function open() {
		drawer.showModal();
		// Without scroll-initial-target the drawer would appear already open, with no slide.
		if (!CSS.supports('scroll-initial-target', 'nearest')) {
			scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
			await nextFrames();
		}
		// 'auto' follows the CSS scroll-behavior, which is smooth only when motion is allowed.
		scroller.scrollTo({ left: 0, behavior: 'auto' });
	}

	function close() {
		// Slide out; the observer closes the dialog once the sheet has left the screen.
		scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
	}

	function closeNow() {
		if (drawer?.open) drawer.close();
		expanded = false;
	}

	// A link in the drawer leads to a new page, so close straight away.
	afterNavigate(closeNow);

	function setup(dialog: HTMLDialogElement) {
		const visible = 1 / window.innerWidth;
		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries.at(-1);
				if (!entry || !dialog.open) return;
				if (entry.intersectionRatio < visible) closeNow();
				if (entry.intersectionRatio === 1) expanded = true;
			},
			{ root: dialog, threshold: [visible, 1] }
		);
		observer.observe(sheet);

		const onClick = (event: MouseEvent) => {
			if (!sheet.contains(event.target as Node)) close();
		};
		const onCancel = (event: Event) => {
			if (event.cancelable) {
				event.preventDefault();
				close();
			}
		};
		dialog.addEventListener('click', onClick);
		dialog.addEventListener('cancel', onCancel);

		// Without scroll-driven animations, fade the backdrop from a scroll listener instead.
		let onScroll: (() => void) | undefined;
		if (!CSS.supports('animation-timeline: scroll()')) {
			onScroll = () => {
				const ratio = 1 - scroller.scrollLeft / sheet.offsetWidth;
				dialog.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
			};
			scroller.addEventListener('scroll', onScroll);
		}

		return () => {
			observer.disconnect();
			dialog.removeEventListener('click', onClick);
			dialog.removeEventListener('cancel', onCancel);
			if (onScroll) scroller.removeEventListener('scroll', onScroll);
		};
	}
</script>

<button
	type="button"
	class="menu-button"
	aria-label="Open the page menu"
	aria-expanded={expanded}
	aria-controls="{id}-drawer"
	onclick={open}
>
	<MenuIcon aria-hidden="true" size={22} />
</button>

<dialog class="drawer" id="{id}-drawer" aria-label="Page menu" bind:this={drawer} {@attach setup}>
	<div class="scroller" bind:this={scroller}>
		<div class="sheet" bind:this={sheet}>
			<div class="sheet-head">
				<span class="sheet-title" aria-hidden="true">Pages</span>
				<!-- svelte-ignore a11y_autofocus -->
				<button
					type="button"
					class="close"
					aria-label="Close the page menu"
					autofocus
					onclick={close}
				>
					<X aria-hidden="true" size={22} />
				</button>
			</div>
			<PageMenu label="Pages" />
		</div>
	</div>
</dialog>

<style>
	.menu-button,
	.close {
		display: inline-grid;
		place-items: center;
		inline-size: 2.75rem;
		block-size: 2.75rem;
		padding: 0;
		border: 1px solid transparent;
		border-radius: var(--radius);
		background: transparent;
		color: var(--ink-strong);
		transition:
			background-color var(--dur-fast) var(--ease),
			scale var(--dur-fast) var(--ease);
	}
	.menu-button:hover,
	.close:hover {
		background: var(--primary-soft);
	}
	.menu-button:active,
	.close:active {
		scale: var(--press);
	}

	.drawer {
		--drawer-width: min(20em, 80dvw, 100dvw - 24px);
		--drawer-backdrop: 0;
		inset: 0;
		inline-size: auto;
		block-size: auto;
		max-inline-size: none;
		max-block-size: none;
		margin: 0;
		padding: 0;
		background: transparent;
		border: 0;
		overflow: visible;
	}
	.drawer::backdrop {
		background: rgb(8 12 30);
		opacity: calc(var(--drawer-backdrop) / 2);
	}

	.scroller {
		position: relative;
		display: grid;
		grid-template-columns: var(--drawer-width) 100%;
		overflow-x: scroll;
		overscroll-behavior: none;
		scrollbar-width: none;
		scroll-snap-type: x mandatory;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='reduce'])) .scroller {
			scroll-behavior: smooth;
		}
	}
	:global(:root[data-motion='full']) .scroller {
		scroll-behavior: smooth;
	}
	.scroller::after {
		content: '';
		scroll-snap-align: end;
		scroll-initial-target: nearest;
	}

	.sheet {
		display: grid;
		grid-template-rows: auto 1fr;
		align-content: start;
		gap: var(--space-4);
		block-size: 100svh;
		padding: var(--space-3);
		overflow-y: auto;
		scroll-snap-align: start;
		scrollbar-width: thin;
		background: var(--glass-solid);
		border-inline-end: 1px solid var(--line);
		color: var(--ink);
	}
	.sheet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-inline-start: var(--space-3);
	}
	.sheet-title {
		font-family: var(--font-heading);
		font-weight: 600;
		color: var(--ink-strong);
	}

	@supports (animation-timeline: scroll()) {
		.drawer {
			timeline-scope: --drawer-fade;
			animation: fade-drawer-backdrop linear both;
			animation-timeline: --drawer-fade;
		}
		.scroller {
			scroll-timeline: --drawer-fade x;
		}
		@property --drawer-backdrop {
			syntax: '<number>';
			inherits: true;
			initial-value: 0;
		}
		@keyframes fade-drawer-backdrop {
			0% {
				--drawer-backdrop: 1;
			}
			100% {
				--drawer-backdrop: 0;
			}
		}
	}
</style>
