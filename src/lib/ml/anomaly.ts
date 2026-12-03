import { createRng, randomInt } from './rng.ts';
import type { Matrix, Vector } from './types.ts';

/** Flags values more than `threshold` standard deviations from the mean. */
export function zScoreFlags(values: Vector, threshold: number): boolean[] {
	const n = values.length;
	const m = values.reduce((s, v) => s + v, 0) / n;
	const sd = Math.sqrt(values.reduce((s, v) => s + (v - m) ** 2, 0) / n);
	if (sd === 0) return values.map(() => false);
	return values.map((v) => Math.abs(v - m) / sd > threshold);
}

type ITree = { size: number } | { feature: number; split: number; left: ITree; right: ITree };

/** Average path length of an unsuccessful search in a binary search tree of n items. */
function c(n: number): number {
	if (n <= 1) return 0;
	if (n === 2) return 1;
	return 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n;
}

function pathLength(tree: ITree, x: number[], depth = 0): number {
	if ('size' in tree) return depth + c(tree.size);
	return pathLength(x[tree.feature] < tree.split ? tree.left : tree.right, x, depth + 1);
}

/**
 * Isolation Forest: random trees cut the data at random until each point is alone. Unusual
 * points are cut off in fewer steps. Scores are between 0 and 1; higher means more unusual,
 * and about 0.5 is normal.
 */
export function fitIsolationForest(
	X: Matrix,
	{
		trees = 100,
		sampleSize = 256,
		seed = 0
	}: { trees?: number; sampleSize?: number; seed?: number } = {}
): { scores: (X: Matrix) => Vector } {
	const random = createRng(seed);
	const psi = Math.min(sampleSize, X.length);
	const limit = Math.ceil(Math.log2(psi));
	const d = X[0]?.length ?? 0;

	function build(rows: Matrix, depth: number): ITree {
		if (depth >= limit || rows.length <= 1) return { size: rows.length };
		const feature = randomInt(random, d);
		const values = rows.map((r) => r[feature]);
		const lo = Math.min(...values);
		const hi = Math.max(...values);
		if (lo === hi) return { size: rows.length };
		const split = lo + random() * (hi - lo);
		return {
			feature,
			split,
			left: build(
				rows.filter((r) => r[feature] < split),
				depth + 1
			),
			right: build(
				rows.filter((r) => r[feature] >= split),
				depth + 1
			)
		};
	}

	const forest: ITree[] = [];
	for (let t = 0; t < trees; t++) {
		const sample: Matrix = [];
		const picked = new Set<number>();
		while (sample.length < psi) {
			const i = randomInt(random, X.length);
			if (picked.has(i)) continue;
			picked.add(i);
			sample.push(X[i]);
		}
		forest.push(build(sample, 0));
	}
	return {
		scores: (rows) =>
			rows.map((x) => {
				const avg = forest.reduce((s, t) => s + pathLength(t, x), 0) / forest.length;
				return 2 ** (-avg / c(psi));
			})
	};
}
