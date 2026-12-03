import type { Matrix, Vector } from './types.ts';

/**
 * K-nearest neighbours. Each new row looks at the k closest training rows (straight-line distance)
 * and takes their most common class, or the mean value for regression. Scale the features first.
 * Ties in distance keep the training order; ties in votes go to the smaller class number, as in
 * scikit-learn.
 */
export function predictKnn(
	Xtrain: Matrix,
	ytrain: Vector,
	Xnew: Matrix,
	{ k = 5, task = 'classification' }: { k?: number; task?: 'classification' | 'regression' } = {}
): Vector {
	return Xnew.map((row) => {
		const near = Xtrain.map((t, i) => ({ i, d: t.reduce((s, v, j) => s + (v - row[j]) ** 2, 0) }))
			.sort((a, b) => a.d - b.d || a.i - b.i)
			.slice(0, k);
		if (task === 'regression') return near.reduce((s, n) => s + ytrain[n.i], 0) / near.length;
		const votes = new Map<number, number>();
		for (const n of near) votes.set(ytrain[n.i], (votes.get(ytrain[n.i]) ?? 0) + 1);
		let best = Infinity;
		let bestVotes = -1;
		for (const [cls, v] of votes)
			if (v > bestVotes || (v === bestVotes && cls < best)) [best, bestVotes] = [cls, v];
		return best;
	});
}
