<script lang="ts">
	/**
	 * A red square, a red circle and a blue circle (deck slide 6). The first two share a colour;
	 * the last two share a shape. Brackets name what each pair has in common.
	 */
</script>

<svg
	class="child-learning"
	viewBox="0 0 300 196"
	role="img"
	aria-label="A red square, a red circle and a blue circle. The first two share a colour; the last two share a shape."
	focusable="false"
>
	<text x="100" y="22" text-anchor="middle" class="note">Both red: same colour</text>
	<path d="M50 44v-10h100v10" class="bracket" />

	<rect x="20" y="62" width="60" height="60" rx="6" class="red" />
	<circle cx="150" cy="92" r="31" class="red" />
	<circle cx="250" cy="92" r="31" class="blue" />

	<path d="M150 140v10h100v-10" class="bracket" />
	<text x="200" y="180" text-anchor="middle" class="note">Both circles: same shape</text>
</svg>

<style>
	.child-learning {
		display: block;
		inline-size: 100%;
		max-inline-size: 22rem;
		block-size: auto;
	}
	.red {
		fill: light-dark(#c8202f, #ff6b78);
	}
	.blue {
		fill: light-dark(#1d4fd8, #6f9bff);
	}
	.bracket {
		fill: none;
		stroke: var(--muted);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.note {
		fill: var(--ink-strong);
		font-family: var(--font-body);
		font-size: 14px;
		font-weight: 700;
	}
</style>
