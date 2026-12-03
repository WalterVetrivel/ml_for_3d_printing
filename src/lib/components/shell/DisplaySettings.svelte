<script lang="ts">
	import Settings from '@lucide/svelte/icons/settings';
	import X from '@lucide/svelte/icons/x';
	import {
		settings,
		parseMotion,
		parseTheme,
		type MotionChoice,
		type ThemeChoice
	} from '#lib/client/settings.svelte.ts';

	const id = $props.id();

	const themeOptions: { value: ThemeChoice; label: string }[] = [
		{ value: 'system', label: 'Same as my device' },
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' }
	];
	const motionOptions: { value: MotionChoice; label: string }[] = [
		{ value: 'system', label: 'Same as my device' },
		{ value: 'full', label: 'Show animations' },
		{ value: 'reduce', label: 'Reduce motion' }
	];

	let systemTheme = $derived(settings.systemDark ? 'dark' : 'light');
	let systemMotion = $derived(settings.systemReduce ? 'reduced' : 'full');
</script>

<button
	type="button"
	class="icon-button"
	popovertarget="{id}-panel"
	aria-label="Display settings"
	interestfor="{id}-tip"
>
	<Settings aria-hidden="true" size={22} />
</button>
<div id="{id}-tip" popover="hint" class="tooltip">Display settings</div>

<dialog id="{id}-panel" popover="auto" class="panel glass" aria-labelledby="{id}-title">
	<div class="panel-head">
		<h2 id="{id}-title">Display settings</h2>
		<button
			type="button"
			class="icon-button"
			popovertarget="{id}-panel"
			popovertargetaction="hide"
			aria-label="Close display settings"
		>
			<X aria-hidden="true" size={20} />
		</button>
	</div>

	<fieldset>
		<legend>Colour theme</legend>
		{#each themeOptions as option (option.value)}
			<label>
				<input
					type="radio"
					name="{id}-theme"
					value={option.value}
					checked={settings.theme === option.value}
					onchange={(event) => settings.setTheme(parseTheme(event.currentTarget.value))}
				/>
				<span>
					{option.label}
					{#if option.value === 'system'}
						<span class="hint-text">(now {systemTheme})</span>
					{/if}
				</span>
			</label>
		{/each}
	</fieldset>

	<fieldset>
		<legend>Motion</legend>
		{#each motionOptions as option (option.value)}
			<label>
				<input
					type="radio"
					name="{id}-motion"
					value={option.value}
					checked={settings.motion === option.value}
					onchange={(event) => settings.setMotion(parseMotion(event.currentTarget.value))}
				/>
				<span>
					{option.label}
					{#if option.value === 'system'}
						<span class="hint-text">(now {systemMotion})</span>
					{/if}
				</span>
			</label>
		{/each}
	</fieldset>
	<p class="note">Your choices are saved in this browser only.</p>
</dialog>

<style>
	.panel {
		inline-size: min(20rem, calc(100vw - 2rem));
		padding: var(--space-4);
		color: var(--ink);
		box-shadow: var(--shadow-raised);
	}
	.panel:popover-open {
		display: grid;
		gap: var(--space-4);
	}
	/* Next to the button where anchor positioning works; otherwise near the top corner. */
	@supports (position-area: block-end) {
		.panel {
			inset: auto;
			margin: var(--space-2) 0 0;
			position-area: block-end span-inline-start;
			position-try-fallbacks: flip-inline;
		}
	}
	@supports not (position-area: block-end) {
		.panel {
			inset: calc(var(--topbar-height) + var(--space-2)) var(--space-4) auto auto;
			margin: 0;
		}
	}
	.panel-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
	}
	h2 {
		font-size: var(--step-1);
	}
	fieldset {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		border: 0;
	}
	legend {
		margin-block-end: var(--space-2);
		padding: 0;
		font-weight: 800;
		color: var(--ink-strong);
	}
	label {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-block-size: 2.5rem;
		padding-inline: var(--space-2);
		border-radius: var(--radius);
		cursor: pointer;
		transition: background-color var(--dur-fast) var(--ease);
	}
	label:hover {
		background: var(--primary-soft);
	}
	input {
		inline-size: 1.125rem;
		block-size: 1.125rem;
		margin: 0;
	}
	.hint-text,
	.note {
		color: var(--muted);
		font-size: var(--step--1);
	}

	/* Fade and settle into place. Movement is 0 when motion is reduced. */
	.panel {
		transition:
			opacity var(--dur) var(--ease-out),
			translate var(--dur) var(--ease-out),
			display var(--dur) allow-discrete,
			overlay var(--dur) allow-discrete;
		@starting-style {
			opacity: 0;
			translate: 0 calc(-6px * var(--move));
		}
	}
	.panel:not(:popover-open) {
		opacity: 0;
		translate: 0 calc(-6px * var(--move));
	}
</style>
