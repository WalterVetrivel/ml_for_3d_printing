<script lang="ts">
	import ArrowUp from '@lucide/svelte/icons/arrow-up';

	let button: HTMLButtonElement;

	/** Focus goes to the page heading, or to the main content if there is none. */
	function focusTop() {
		const heading = document.querySelector<HTMLElement>('main h1:not(dialog h1)');
		if (heading) {
			if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
			heading.focus({ preventScroll: true });
		} else {
			document.getElementById('main')?.focus({ preventScroll: true });
		}
	}

	function toTop() {
		// 'auto' follows the CSS scroll-behavior, which is smooth only when motion is allowed.
		window.scrollTo({ top: 0, behavior: 'auto' });
		focusTop();
	}

	/**
	 * Without scroll-state container queries, show the button once a sentinel covering the first
	 * screen has scrolled out of view.
	 */
	function sentinel(el: HTMLElement) {
		if (CSS.supports('container-type: scroll-state')) return;
		const root = document.documentElement;
		const observer = new IntersectionObserver(([entry]) => {
			root.classList.toggle('scrolled', !entry.isIntersecting);
		});
		observer.observe(el);
		return () => {
			observer.disconnect();
			root.classList.remove('scrolled');
		};
	}

	/**
	 * If the button hides while it has focus (for example after pressing Home), focus would drop
	 * to the body. Move it to the main content instead.
	 */
	function onFocusOut(event: FocusEvent) {
		if (event.relatedTarget) return;
		requestAnimationFrame(() => {
			if (
				document.activeElement === document.body &&
				getComputedStyle(button).visibility === 'hidden'
			) {
				focusTop();
			}
		});
	}
</script>

<div class="sentinel" aria-hidden="true" {@attach sentinel}></div>

<button
	type="button"
	class="back-to-top button button-secondary"
	bind:this={button}
	onclick={toTop}
	onfocusout={onFocusOut}
>
	<ArrowUp aria-hidden="true" size={18} />
	<span>Back to top</span>
</button>

<style>
	.sentinel {
		position: absolute;
		inset-block-start: 0;
		inline-size: 1px;
		block-size: 100svh;
		pointer-events: none;
		visibility: hidden;
	}
	.back-to-top {
		position: fixed;
		inset-block-end: var(--space-4);
		inset-inline-end: var(--space-4);
		z-index: 9;
		box-shadow: var(--shadow-raised);
		visibility: hidden;
		opacity: 0;
		translate: 0 calc(12px * var(--move));
		transition:
			visibility var(--dur),
			opacity var(--dur) var(--ease),
			translate var(--dur) var(--ease),
			background-color var(--dur-fast) var(--ease),
			scale var(--dur-fast) var(--ease);
	}
	@container scroll-state(scrollable: top) {
		.back-to-top {
			visibility: visible;
			opacity: 1;
			translate: 0 0;
		}
	}
	:global(:root.scrolled) .back-to-top {
		visibility: visible;
		opacity: 1;
		translate: 0 0;
	}
	.back-to-top:hover {
		translate: 0 var(--lift);
	}
	@media (width < 40rem) {
		.back-to-top span {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		.back-to-top {
			padding: 0;
			inline-size: 3rem;
			block-size: 3rem;
		}
	}
</style>
