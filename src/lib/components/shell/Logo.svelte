<!-- Site mark: a printed layer stack with a data point. Decorative; the site name sits beside it. -->
<svg class="logo" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
	<rect x="1" y="1" width="30" height="30" rx="7" class="tile" />
	<path d="M8 22h16M10 18h12M12 14h8" class="layers" />
	<circle cx="22.5" cy="9.5" r="2.5" class="dot" />
</svg>

<style>
	.logo {
		flex: none;
	}
	.tile {
		fill: var(--primary);
	}
	.layers {
		stroke: var(--on-primary);
		stroke-width: 2.5;
		stroke-linecap: round;
		fill: none;
	}
	.dot {
		fill: var(--accent);
	}
</style>
