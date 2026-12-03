<script lang="ts">
	import type { Component } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/** An icon-only button. Its label is also shown as a tooltip on hover and focus. */
	type Props = Omit<HTMLButtonAttributes, 'children'> & { label: string; icon: Component };
	let { label, icon: Icon, type = 'button', class: extra = '', ...rest }: Props = $props();
	const id = $props.id();
</script>

<button {type} class={['icon-button', extra]} aria-label={label} interestfor="{id}-tip" {...rest}>
	<Icon aria-hidden="true" size={20} />
</button>
<span id="{id}-tip" popover="hint" class="tooltip">{label}</span>
