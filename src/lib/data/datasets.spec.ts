import { describe, expect, it } from 'vitest';
import { cleanPrints, prints, printJobs, nozzleLog } from './datasets.ts';

describe('datasets', () => {
	it('match the row counts in data/README.md', () => {
		expect(prints).toHaveLength(308);
		expect(printJobs).toHaveLength(180);
		expect(nozzleLog).toHaveLength(2160);
	});

	it('cleanPrints drops rows with gaps and repeated rows', () => {
		const clean = cleanPrints();
		expect(clean.length).toBeLessThan(prints.length);
		expect(clean.every((r) => Object.values(r).every((v) => v !== null))).toBe(true);
		expect(new Set(clean.map((r) => JSON.stringify(r))).size).toBe(clean.length);
	});
});
