import { createRng, randomInt } from './rng.ts';
import type { Matrix } from './types.ts';

export type KMeansStep = { labels: number[]; centres: Matrix };
export type KMeansResult = KMeansStep & {
	steps: KMeansStep[];
	iterations: number;
	inertia: number;
};

const dist2 = (a: number[], b: number[]) => a.reduce((s, v, j) => s + (v - b[j]) ** 2, 0);

/** Picks k starting centres with k-means++: each new centre is likely to be far from the others. */
export function initCentres(X: Matrix, k: number, seed: number): Matrix {
	const random = createRng(seed);
	const centres: Matrix = [X[randomInt(random, X.length)]];
	while (centres.length < k) {
		const d = X.map((x) => Math.min(...centres.map((c) => dist2(x, c))));
		const total = d.reduce((s, v) => s + v, 0);
		let r = random() * total;
		let i = 0;
		while (i < d.length - 1 && r >= d[i]) r -= d[i++];
		centres.push(X[i]);
	}
	return centres.map((c) => [...c]);
}

/** Gives each point the number of its nearest centre. */
export function assign(X: Matrix, centres: Matrix): number[] {
	return X.map((x) => {
		let best = 0;
		let bestD = Infinity;
		centres.forEach((c, j) => {
			const d = dist2(x, c);
			if (d < bestD) [best, bestD] = [j, d];
		});
		return best;
	});
}

/** Moves each centre to the mean of its points. A centre with no points stays where it is. */
export function moveCentres(X: Matrix, labels: number[], centres: Matrix): Matrix {
	return centres.map((c, j) => {
		const members = X.filter((_, i) => labels[i] === j);
		if (members.length === 0) return [...c];
		return c.map((_, f) => members.reduce((s, m) => s + m[f], 0) / members.length);
	});
}

/**
 * K-means: repeat "assign each point to its nearest centre" and "move each centre to the mean of
 * its points" until nothing changes. steps records the state after every assign and move, for the
 * step-by-step demo.
 */
export function kMeans(
	X: Matrix,
	{
		k,
		seed = 0,
		maxIter = 100,
		centres: start
	}: { k: number; seed?: number; maxIter?: number; centres?: Matrix }
): KMeansResult {
	let centres = start ? start.map((c) => [...c]) : initCentres(X, k, seed);
	let labels = assign(X, centres);
	const steps: KMeansStep[] = [{ labels, centres }];
	let iterations = 0;
	for (; iterations < maxIter; iterations++) {
		const moved = moveCentres(X, labels, centres);
		steps.push({ labels, centres: moved });
		const next = assign(X, moved);
		const settled = next.every((l, i) => l === labels[i]);
		centres = moved;
		if (settled) break;
		labels = next;
		steps.push({ labels, centres });
	}
	const inertia = X.reduce((s, x, i) => s + dist2(x, centres[labels[i]]), 0);
	return { labels, centres, steps, iterations: iterations + 1, inertia };
}
