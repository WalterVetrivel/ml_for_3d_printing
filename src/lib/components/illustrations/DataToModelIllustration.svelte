<script lang="ts">
	/** Data goes into a model, and a prediction comes out. Decorative unless `label` is given. */
	let { label }: { label?: string } = $props();
</script>

<svg
	class="illustration"
	viewBox="0 0 320 160"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	<!-- data table -->
	<rect x="10" y="30" width="90" height="100" rx="8" class="soft" />
	<rect x="10" y="30" width="90" height="100" rx="8" class="line" />
	<path d="M10 54h90M10 78h90M10 102h90M50 30v100" class="line thin" />
	<rect x="10" y="30" width="90" height="24" rx="8" class="fill-primary head" />
	<!-- arrow in -->
	<path d="M112 80h34m-8-8 8 8-8 8" class="line" />
	<!-- model: connected nodes -->
	<rect x="156" y="34" width="92" height="92" rx="8" class="soft" />
	<rect x="156" y="34" width="92" height="92" rx="8" class="line" />
	<path
		d="M178 58l24 22-24 22M202 80l24-22M202 80l24 22M178 58l48 0M178 102l48 0"
		class="line thin"
	/>
	<circle cx="178" cy="58" r="6" class="node" />
	<circle cx="178" cy="102" r="6" class="node" />
	<circle cx="202" cy="80" r="7" class="node accent" />
	<circle cx="226" cy="58" r="6" class="node" />
	<circle cx="226" cy="102" r="6" class="node" />
	<!-- arrow out -->
	<path d="M258 80h22m-8-8 8 8-8 8" class="line" />
	<!-- prediction -->
	<circle cx="298" cy="80" r="14" class="fill-accent" />
	<path d="M291 80l5 5 9-10" class="tick" />
</svg>

<style>
	.illustration {
		inline-size: 100%;
		block-size: auto;
		max-inline-size: 24rem;
	}
	.line {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.thin {
		stroke-width: 1.5;
		opacity: 0.6;
	}
	.soft {
		fill: var(--primary-soft);
	}
	.fill-primary {
		fill: var(--primary);
	}
	.head {
		opacity: 0.85;
	}
	.fill-accent {
		fill: var(--accent);
	}
	.node {
		fill: var(--surface);
		stroke: var(--primary);
		stroke-width: 2.5;
	}
	.node.accent {
		fill: var(--accent);
		stroke: var(--accent);
	}
	.tick {
		fill: none;
		stroke: #fff;
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
