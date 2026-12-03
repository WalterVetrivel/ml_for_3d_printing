import { describe, expect, it } from 'vitest';
import { parseCsv, splitLine } from './build-data.ts';

const columns = { id: 'string', value: 'number' } as const;

describe('splitLine', () => {
	it('splits plain and quoted fields', () => {
		expect(splitLine('a,b,c')).toEqual(['a', 'b', 'c']);
		expect(splitLine('"a, b","say ""hi""",')).toEqual(['a, b', 'say "hi"', '']);
	});
});

describe('parseCsv', () => {
	it('reads numbers, strings and empty cells', () => {
		expect(parseCsv('id,value\nP1,2.5\nP2,\n', columns)).toEqual([
			{ id: 'P1', value: 2.5 },
			{ id: 'P2', value: null }
		]);
	});

	it('ignores a byte order mark and Windows line endings', () => {
		expect(parseCsv('\uFEFFid,value\r\nP1,3\r\n', columns)).toEqual([{ id: 'P1', value: 3 }]);
	});

	it('rejects wrong columns, field counts and numbers', () => {
		expect(() => parseCsv('id,amount\nP1,2', columns)).toThrow(/columns/);
		expect(() => parseCsv('id,value\nP1,2,3', columns)).toThrow(/fields/);
		expect(() => parseCsv('id,value\nP1,abc', columns)).toThrow(/not a number/);
	});
});
