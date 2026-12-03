<script lang="ts">
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import Pause from '@lucide/svelte/icons/circle-pause';
	import { settings } from '#lib/client/settings.svelte.ts';

	/**
	 * Two toggle buttons in the top bar: dark theme and reduced motion. Each is a button with
	 * aria-pressed, so screen readers say whether it is on. Choices are saved in this browser.
	 */
	const id = $props.id();
</script>

<div class="toggles">
	<button
		type="button"
		class="icon-button"
		aria-pressed={settings.dark}
		aria-label="Dark theme"
		interestfor="{id}-theme"
		onclick={() => settings.toggleTheme()}
	>
		{#if settings.dark}<Moon aria-hidden="true" size={20} />{:else}<Sun
				aria-hidden="true"
				size={20}
			/>{/if}
	</button>
	<div id="{id}-theme" popover="hint" class="tooltip">
		{settings.dark ? 'Switch to the light theme' : 'Switch to the dark theme'}
	</div>
	<button
		type="button"
		class="icon-button"
		aria-pressed={!settings.motionAllowed}
		aria-label="Reduce motion"
		interestfor="{id}-motion"
		onclick={() => settings.toggleMotion()}
	>
		{#if settings.motionAllowed}<Sparkles aria-hidden="true" size={20} />{:else}<Pause
				aria-hidden="true"
				size={20}
			/>{/if}
	</button>
	<div id="{id}-motion" popover="hint" class="tooltip">
		{settings.motionAllowed ? 'Turn animations off' : 'Turn animations on'}
	</div>
</div>

<style>
	.toggles {
		display: flex;
		gap: var(--space-1);
	}
	button[aria-pressed='true'] {
		background: var(--tone-navy-soft);
		color: var(--tone-navy);
	}
</style>
