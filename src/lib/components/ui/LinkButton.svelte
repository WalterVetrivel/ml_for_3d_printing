<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import ExternalLink from '@lucide/svelte/icons/external-link';

	type Props = HTMLAnchorAttributes & {
		href: string;
		variant?: 'primary' | 'secondary' | 'ghost';
		size?: 'normal' | 'small';
		/** Opens another site. Adds an icon and safe rel values. */
		external?: boolean;
		children: Snippet;
	};
	let {
		href,
		variant = 'primary',
		size = 'normal',
		external = false,
		class: extra = '',
		children,
		...rest
	}: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass resolved or external links -->
<a
	{href}
	class={['button', `button-${variant}`, size === 'small' && 'button-small', extra]}
	rel={external ? 'noopener noreferrer' : undefined}
	{...rest}
>
	{@render children()}
	{#if external}
		<ExternalLink aria-hidden="true" size={16} />
		<span class="visually-hidden">(opens another site)</span>
	{/if}
</a>
