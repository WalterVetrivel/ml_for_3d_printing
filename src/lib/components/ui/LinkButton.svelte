<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import ExternalLink from '@lucide/svelte/icons/external-link';

	type Props = HTMLAnchorAttributes & {
		href: string;
		variant?: 'primary' | 'secondary' | 'ghost';
		size?: 'normal' | 'small';
		/** Opens another site in a new tab, with an icon, hidden text and safe rel values. */
		external?: boolean;
		/** An icon before the text, such as an arrow or a flask. */
		icon?: Component;
		children: Snippet;
	};
	let {
		href,
		variant = 'primary',
		size = 'normal',
		external = false,
		icon: Icon,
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
	target={external ? '_blank' : undefined}
	{...rest}
>
	{#if Icon}<Icon aria-hidden="true" size={18} />{/if}
	{@render children()}
	{#if external}
		<ExternalLink aria-hidden="true" size={16} />
		<span class="visually-hidden">(opens in a new tab)</span>
	{/if}
</a>
