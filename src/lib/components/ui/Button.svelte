<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & {
		variant?: 'primary' | 'secondary' | 'ghost';
		size?: 'normal' | 'small';
		children: Snippet;
	};
	let {
		variant = 'primary',
		size = 'normal',
		type = 'button',
		class: extra = '',
		children,
		...rest
	}: Props = $props();
</script>

<button
	{type}
	class={['button', `button-${variant}`, size === 'small' && 'button-small', extra]}
	{...rest}
>
	{@render children()}
</button>
