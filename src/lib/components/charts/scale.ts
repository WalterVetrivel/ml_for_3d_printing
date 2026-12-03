/** Small helpers for drawing charts in SVG without a chart library. */

export type Domain = [number, number];

/** Maps a value from the domain onto the range, in a straight line. */
export function linear(domain: Domain, range: Domain): (value: number) => number {
	const [d0, d1] = domain;
	const [r0, r1] = range;
	const span = d1 - d0 || 1;
	return (value) => r0 + ((value - d0) / span) * (r1 - r0);
}

/** A domain covering all values, widened slightly and rounded to tidy tick steps. */
export function niceDomain(values: number[], count = 5, includeZero = false): Domain {
	let min = Math.min(...values);
	let max = Math.max(...values);
	if (includeZero) {
		min = Math.min(0, min);
		max = Math.max(0, max);
	}
	if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
	if (min === max) {
		min -= 1;
		max += 1;
	}
	const step = niceStep((max - min) / count);
	return [Math.floor(min / step) * step, Math.ceil(max / step) * step];
}

export function niceStep(rough: number): number {
	const power = 10 ** Math.floor(Math.log10(rough));
	const fraction = rough / power;
	const nice =
		fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
	return nice * power;
}

/** Evenly spaced tick values across a domain. */
export function ticks(domain: Domain, count = 5): number[] {
	const step = niceStep((domain[1] - domain[0]) / count);
	const first = Math.ceil(domain[0] / step) * step;
	const out: number[] = [];
	for (let v = first; v <= domain[1] + step / 1e6; v += step) out.push(Number(v.toFixed(10)));
	return out;
}

/** Formats a number with up to the given decimals and no trailing zeros. */
export function formatNumber(value: number, decimals = 2): string {
	return Number(value.toFixed(decimals)).toLocaleString('en-IN');
}
