import { createRng, randomInt } from './rng.ts';
import type { Matrix, Vector } from './types.ts';

/**
 * A CART decision tree. For classification, y holds class numbers (0, 1, 2 …) and leaves store the
 * share of each class. For regression, leaves store the mean. Splits use Gini impurity or squared
 * error, with thresholds halfway between neighbouring values, as in scikit-learn.
 */
export type Task = 'classification' | 'regression';
export type TreeNode =
	| { leaf: true; value: number; proba?: Vector; n: number }
	| { leaf: false; feature: number; threshold: number; left: TreeNode; right: TreeNode; n: number };

export type TreeOptions = {
	task: Task;
	maxDepth?: number;
	minLeaf?: number;
	/** Features tried at each split; fewer than all makes a random forest's trees differ. */
	maxFeatures?: number;
	seed?: number;
};

function leafFor(y: Vector, task: Task, classes: number): TreeNode {
	if (task === 'regression')
		return { leaf: true, value: y.reduce((s, v) => s + v, 0) / y.length, n: y.length };
	const counts = new Array<number>(classes).fill(0);
	for (const v of y) counts[v]++;
	const proba = counts.map((c) => c / y.length);
	return { leaf: true, value: proba.indexOf(Math.max(...proba)), proba, n: y.length };
}

/** Impurity × count, so the best split has the smallest sum over both sides. */
function cost(sum: number, sumSq: number, counts: number[] | null, n: number): number {
	if (n === 0) return 0;
	if (counts) return n - counts.reduce((s, c) => s + c * c, 0) / n; // n × Gini
	return sumSq - (sum * sum) / n; // n × variance
}

export function fitTree(X: Matrix, y: Vector, options: TreeOptions): TreeNode {
	const { task, maxDepth = Infinity, minLeaf = 1 } = options;
	const d = X[0]?.length ?? 0;
	const maxFeatures = Math.min(d, options.maxFeatures ?? d);
	const random = createRng(options.seed ?? 0);
	const classes = task === 'classification' ? Math.max(...y) + 1 : 0;

	function grow(idx: number[], depth: number): TreeNode {
		const ys = idx.map((i) => y[i]);
		const pure = ys.every((v) => v === ys[0]);
		if (depth >= maxDepth || idx.length < 2 * minLeaf || pure) return leafFor(ys, task, classes);

		// Pick which features to try at this split.
		let features = Array.from({ length: d }, (_, j) => j);
		if (maxFeatures < d) {
			for (let i = d - 1; i > 0; i--) {
				const j = randomInt(random, i + 1);
				[features[i], features[j]] = [features[j], features[i]];
			}
			features = features.slice(0, maxFeatures);
		}

		const totalSum = ys.reduce((s, v) => s + v, 0);
		const totalSq = ys.reduce((s, v) => s + v * v, 0);
		const totalCounts = classes ? new Array<number>(classes).fill(0) : null;
		if (totalCounts) for (const v of ys) totalCounts[v]++;
		let best = {
			cost: cost(totalSum, totalSq, totalCounts, idx.length) - 1e-12,
			feature: -1,
			threshold: 0
		};

		for (const f of features) {
			const sorted = [...idx].sort((a, b) => X[a][f] - X[b][f]);
			let lSum = 0;
			let lSq = 0;
			const lCounts = classes ? new Array<number>(classes).fill(0) : null;
			for (let k = 0; k < sorted.length - 1; k++) {
				const v = y[sorted[k]];
				lSum += v;
				lSq += v * v;
				if (lCounts) lCounts[v]++;
				const nL = k + 1;
				const nR = sorted.length - nL;
				const a = X[sorted[k]][f];
				const b = X[sorted[k + 1]][f];
				if (a === b || nL < minLeaf || nR < minLeaf) continue;
				const rCounts = lCounts && totalCounts ? totalCounts.map((c, j) => c - lCounts[j]) : null;
				const c = cost(lSum, lSq, lCounts, nL) + cost(totalSum - lSum, totalSq - lSq, rCounts, nR);
				if (c < best.cost) best = { cost: c, feature: f, threshold: (a + b) / 2 };
			}
		}
		if (best.feature === -1) return leafFor(ys, task, classes);
		const left = idx.filter((i) => X[i][best.feature] <= best.threshold);
		const right = idx.filter((i) => X[i][best.feature] > best.threshold);
		return {
			leaf: false,
			feature: best.feature,
			threshold: best.threshold,
			left: grow(left, depth + 1),
			right: grow(right, depth + 1),
			n: idx.length
		};
	}

	return grow(
		X.map((_, i) => i),
		0
	);
}

function leafOf(node: TreeNode, row: Vector): Extract<TreeNode, { leaf: true }> {
	let n = node;
	while (!n.leaf) n = row[n.feature] <= n.threshold ? n.left : n.right;
	return n;
}

/** Class number (classification) or value (regression) for each row. */
export function predictTree(tree: TreeNode, X: Matrix): Vector {
	return X.map((row) => leafOf(tree, row).value);
}

/** Class shares for each row (classification only). */
export function predictTreeProba(tree: TreeNode, X: Matrix): Matrix {
	return X.map((row) => leafOf(tree, row).proba ?? []);
}

/** How deep the tree grew. */
export function treeDepth(node: TreeNode): number {
	return node.leaf ? 0 : 1 + Math.max(treeDepth(node.left), treeDepth(node.right));
}

/**
 * A random forest: many trees, each trained on a bootstrap sample of the rows and trying a random
 * subset of features at each split. Classification averages the class shares; regression
 * averages the values.
 */
export type Forest = { trees: TreeNode[]; task: Task };

export function fitForest(
	X: Matrix,
	y: Vector,
	{
		task,
		trees = 100,
		maxDepth,
		minLeaf = 1,
		maxFeatures,
		seed = 0
	}: TreeOptions & { trees?: number }
): Forest {
	const random = createRng(seed);
	const d = X[0]?.length ?? 0;
	const features =
		maxFeatures ?? (task === 'classification' ? Math.max(1, Math.round(Math.sqrt(d))) : d);
	const out: TreeNode[] = [];
	for (let t = 0; t < trees; t++) {
		const sample = X.map(() => randomInt(random, X.length));
		out.push(
			fitTree(
				sample.map((i) => X[i]),
				sample.map((i) => y[i]),
				{ task, maxDepth, minLeaf, maxFeatures: features, seed: randomInt(random, 2 ** 31) }
			)
		);
	}
	return { trees: out, task };
}

export function predictForest(forest: Forest, X: Matrix): Vector {
	if (forest.task === 'regression') {
		return X.map(
			(row) => forest.trees.reduce((s, t) => s + leafOf(t, row).value, 0) / forest.trees.length
		);
	}
	return predictForestProba(forest, X).map((p) => p.indexOf(Math.max(...p)));
}

export function predictForestProba(forest: Forest, X: Matrix): Matrix {
	return X.map((row) => {
		const sum: number[] = [];
		for (const t of forest.trees) {
			(leafOf(t, row).proba ?? []).forEach((p, j) => (sum[j] = (sum[j] ?? 0) + p));
		}
		return Array.from(sum, (s) => (s ?? 0) / forest.trees.length);
	});
}
