<script lang="ts">
	/** A desktop 3D printer printing a part. Decorative unless `label` is given. */
	let { label }: { label?: string } = $props();
</script>

<svg
	class="illustration"
	viewBox="0 0 240 200"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	<!-- frame -->
	<rect x="30" y="20" width="180" height="160" rx="8" class="soft" />
	<path d="M30 52h180M54 20v160M186 20v160" class="line" />
	<rect x="30" y="20" width="180" height="160" rx="8" class="line" />
	<!-- gantry and nozzle -->
	<rect x="62" y="66" width="116" height="10" rx="3" class="fill-primary" />
	<path d="M108 76h24v14l-6 8h-12l-6-8z" class="line fill-surface" />
	<path d="M120 98v6" class="line accent-line" />
	<!-- printed part, layer by layer -->
	<path d="M96 146h48M98 140h44M100 134h40M103 128h34M106 122h28M110 116h20" class="layers" />
	<path d="M112 110h16" class="layers accent-line" />
	<!-- bed -->
	<rect x="70" y="150" width="100" height="10" rx="3" class="fill-primary" />
	<!-- control screen -->
	<rect x="150" y="30" width="28" height="14" rx="3" class="line fill-surface" />
	<circle cx="164" cy="37" r="3" class="fill-accent" />
	<!-- spark of insight -->
	<path d="M196 96l4-10 4 10 10 4-10 4-4 10-4-10-10-4z" class="fill-accent" />
</svg>

<style>
	.illustration {
		inline-size: 100%;
		block-size: auto;
		max-inline-size: 20rem;
	}
	.line {
		fill: none;
		stroke: var(--ink-strong);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.soft {
		fill: var(--primary-soft);
	}
	.fill-surface {
		fill: var(--surface);
	}
	.fill-primary {
		fill: var(--primary);
	}
	.fill-accent {
		fill: var(--accent);
	}
	.layers {
		fill: none;
		stroke: var(--primary);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.accent-line {
		stroke: var(--accent);
	}
</style>
