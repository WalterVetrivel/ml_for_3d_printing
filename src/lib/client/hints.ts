/**
 * Tooltips and toggletips use popover="hint" with the interestfor attribute. This module:
 *  1. adds the ARIA that browsers do not yet expose consistently (wireHints),
 *  2. keeps aria-expanded on toggletip buttons in sync with their popover,
 *  3. where popover="hint" is missing (Safari), opens toggletips as popover="auto",
 *  4. where interestfor is missing, shows hints on hover and focus.
 *
 * Step 4 is a small stand-in for the `interestfor` npm polyfill. That polyfill adds <style>
 * elements at run time, which our Content Security Policy blocks, so we do the hover and focus
 * part here and style both states with :is(:interest-source, .interest-source).
 */

const OWNED = new WeakSet<Element>();

function normalise(text: string | null | undefined): string {
	return (text ?? '').replace(/\s+/g, ' ').trim();
}

function accessibleName(el: Element): string {
	const labelledby = el.getAttribute('aria-labelledby');
	if (labelledby) {
		return normalise(
			labelledby
				.split(/\s+/)
				.map((id) => document.getElementById(id)?.textContent ?? '')
				.join(' ')
		);
	}
	const label = el.getAttribute('aria-label');
	if (label) return normalise(label);
	const parts: string[] = [];
	const walk = (node: Node) => {
		if (node.nodeType === Node.TEXT_NODE) parts.push(node.textContent ?? '');
		else if (node instanceof Element) {
			if (node.getAttribute('aria-hidden') === 'true') return;
			if (node instanceof HTMLImageElement) parts.push(node.alt);
			node.childNodes.forEach(walk);
		}
	};
	walk(el);
	return normalise(parts.join(' ')) || normalise(el.getAttribute('title'));
}

function opensOnActivation(trigger: Element, hint: Element): boolean {
	return (
		trigger.getAttribute('popovertarget') === hint.id ||
		trigger.getAttribute('commandfor') === hint.id
	);
}

/** Adds ARIA to every [interestfor] trigger under root whose target is a hint popover. */
export function wireHints(root: ParentNode = document): void {
	for (const trigger of root.querySelectorAll('[interestfor]')) {
		const id = trigger.getAttribute('interestfor');
		const hint = id ? document.getElementById(id) : null;
		if (!hint || hint.getAttribute('popover') !== 'hint') continue;

		const name = accessibleName(trigger);
		if (name === normalise(hint.textContent)) continue;
		if (!hint.hasAttribute('role')) hint.setAttribute('role', 'tooltip');

		if (!name) {
			if (!trigger.hasAttribute('aria-labelledby'))
				trigger.setAttribute('aria-labelledby', hint.id);
		} else if (opensOnActivation(trigger, hint)) {
			if (!trigger.hasAttribute('aria-expanded')) {
				trigger.setAttribute('aria-expanded', String(hint.matches(':popover-open')));
				OWNED.add(trigger);
			}
		} else if (!trigger.hasAttribute('aria-describedby')) {
			trigger.setAttribute('aria-describedby', hint.id);
		}
	}
}

function hintSupported(): boolean {
	const probe = document.createElement('div');
	probe.popover = 'hint';
	return probe.popover === 'hint';
}

function show(hint: HTMLElement, source: HTMLElement): void {
	if (hint.matches(':popover-open')) return;
	try {
		hint.showPopover({ source });
	} catch {
		hint.showPopover();
	}
}

function hide(hint: HTMLElement): void {
	if (hint.matches(':popover-open')) hint.hidePopover();
}

/** Hover and focus support for browsers without interestfor. Returns a cleanup function. */
function interestFallback(): () => void {
	const OPEN_DELAY = 300;
	const CLOSE_DELAY = 250;
	const timers = new WeakMap<HTMLElement, number>();
	const sources = new WeakMap<HTMLElement, HTMLElement>();

	const targetOf = (trigger: HTMLElement) => {
		const id = trigger.getAttribute('interestfor');
		const el = id ? document.getElementById(id) : null;
		return el?.hasAttribute('popover') ? el : null;
	};
	const triggerFrom = (event: Event) =>
		event.target instanceof Element ? event.target.closest<HTMLElement>('[interestfor]') : null;
	const hintFrom = (event: Event) =>
		event.target instanceof Element ? event.target.closest<HTMLElement>('[popover]') : null;

	const schedule = (hint: HTMLElement, fn: () => void, delay: number) => {
		clearTimeout(timers.get(hint));
		timers.set(hint, window.setTimeout(fn, delay));
	};
	const gain = (trigger: HTMLElement, delay: number) => {
		const hint = targetOf(trigger);
		if (!hint) return;
		schedule(
			hint,
			() => {
				sources.get(hint)?.classList.remove('interest-source');
				sources.set(hint, trigger);
				trigger.classList.add('interest-source');
				hint.classList.add('interest-target');
				show(hint, trigger);
			},
			delay
		);
	};
	const lose = (hint: HTMLElement) => {
		schedule(
			hint,
			() => {
				// Keep it open while the pointer or focus is on the trigger or the hint (WCAG 1.4.13).
				const trigger = sources.get(hint);
				const engaged = [hint, trigger].some(
					(el) => el && (el.matches(':hover') || el.contains(document.activeElement))
				);
				if (!engaged) hide(hint);
			},
			CLOSE_DELAY
		);
	};

	const onOver = (event: PointerEvent) => {
		if (event.pointerType === 'touch') return;
		const trigger = triggerFrom(event);
		if (trigger) return gain(trigger, OPEN_DELAY);
		const hint = hintFrom(event);
		if (hint) clearTimeout(timers.get(hint));
	};
	const onOut = (event: PointerEvent) => {
		const trigger = triggerFrom(event);
		const hint = trigger ? targetOf(trigger) : hintFrom(event);
		if (hint) lose(hint);
	};
	const onFocusIn = (event: FocusEvent) => {
		const trigger = triggerFrom(event);
		if (trigger && trigger.matches(':focus-visible')) gain(trigger, 0);
	};
	const onFocusOut = (event: FocusEvent) => {
		const trigger = triggerFrom(event);
		const hint = trigger ? targetOf(trigger) : hintFrom(event);
		if (hint) lose(hint);
	};
	const onToggle = (event: Event) => {
		const hint = event.target as HTMLElement;
		if ((event as ToggleEvent).newState === 'closed') {
			hint.classList.remove('interest-target');
			sources.get(hint)?.classList.remove('interest-source');
		}
	};
	// Where hint popovers act as manual ones, Escape must still close them.
	const onKey = (event: KeyboardEvent) => {
		if (event.key !== 'Escape') return;
		for (const hint of document.querySelectorAll<HTMLElement>('[popover="hint"]')) hide(hint);
	};

	document.addEventListener('pointerover', onOver);
	document.addEventListener('pointerout', onOut);
	document.addEventListener('focusin', onFocusIn);
	document.addEventListener('focusout', onFocusOut);
	document.addEventListener('toggle', onToggle, true);
	document.addEventListener('keydown', onKey);
	return () => {
		document.removeEventListener('pointerover', onOver);
		document.removeEventListener('pointerout', onOut);
		document.removeEventListener('focusin', onFocusIn);
		document.removeEventListener('focusout', onFocusOut);
		document.removeEventListener('toggle', onToggle, true);
		document.removeEventListener('keydown', onKey);
	};
}

/** Starts the document-wide listeners. Call once in the browser. */
export function startHints(): () => void {
	const cleanups: Array<() => void> = [];

	// toggle does not bubble, so listen in the capture phase.
	const syncExpanded = (event: Event) => {
		const hint = event.target as HTMLElement;
		if (!hint.id) return;
		const open = (event as ToggleEvent).newState === 'open';
		for (const trigger of document.querySelectorAll(`[interestfor="${CSS.escape(hint.id)}"]`)) {
			if (OWNED.has(trigger)) trigger.setAttribute('aria-expanded', String(open));
		}
	};
	document.addEventListener('toggle', syncExpanded, true);
	cleanups.push(() => document.removeEventListener('toggle', syncExpanded, true));

	if (!hintSupported()) {
		// A toggletip opened by click has no interest to lose, so a manual popover would never
		// close. The type must change in beforetoggle, before the browser reads it.
		const toAuto = (event: Event) => {
			const target = event.target as HTMLElement;
			const isToggletip =
				target.getAttribute('popover') === 'hint' &&
				document.querySelector(`[popovertarget="${CSS.escape(target.id)}"]`);
			if ((event as ToggleEvent).newState === 'open' && isToggletip) target.popover = 'auto';
		};
		document.addEventListener('beforetoggle', toAuto, true);
		cleanups.push(() => document.removeEventListener('beforetoggle', toAuto, true));
	}

	// Escape closes every open hint (WCAG 1.4.13), whichever way it was opened, and keeps it
	// closed while focus stays on its trigger. Some Chrome versions give the focused trigger
	// interest again right after Escape, which would reopen the hint.
	const dismissed = new Set<HTMLElement>();
	const onEscape = (event: KeyboardEvent) => {
		if (event.key !== 'Escape') return;
		for (const hint of document.querySelectorAll<HTMLElement>('[popover="hint"]:popover-open')) {
			dismissed.add(hint);
			hint.hidePopover();
		}
	};
	const keepClosed = (event: Event) => {
		const hint = event.target as HTMLElement;
		if ((event as ToggleEvent).newState === 'open' && dismissed.has(hint)) event.preventDefault();
	};
	// Moving focus or the pointer, or clicking, is a new request: the hint may open again.
	const reset = () => dismissed.clear();
	document.addEventListener('keydown', onEscape, true);
	document.addEventListener('beforetoggle', keepClosed, true);
	document.addEventListener('focusin', reset, true);
	document.addEventListener('pointerdown', reset, true);
	document.addEventListener('pointerover', reset, true);
	cleanups.push(() => {
		document.removeEventListener('keydown', onEscape, true);
		document.removeEventListener('beforetoggle', keepClosed, true);
		document.removeEventListener('focusin', reset, true);
		document.removeEventListener('pointerdown', reset, true);
		document.removeEventListener('pointerover', reset, true);
	});

	if (!('interestForElement' in HTMLButtonElement.prototype)) cleanups.push(interestFallback());

	return () => cleanups.forEach((fn) => fn());
}
