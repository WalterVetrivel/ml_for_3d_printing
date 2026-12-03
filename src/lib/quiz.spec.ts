import { describe, expect, it } from 'vitest';
import { parseSavedAnswer, quizKey } from './quiz.ts';

describe('parseSavedAnswer', () => {
	it('accepts an index inside the option range', () => {
		expect(parseSavedAnswer('0', 3)).toBe(0);
		expect(parseSavedAnswer('2', 3)).toBe(2);
	});

	it('rejects missing, out of range and malformed values', () => {
		expect(parseSavedAnswer(null, 3)).toBeNull();
		expect(parseSavedAnswer('3', 3)).toBeNull();
		expect(parseSavedAnswer('-1', 3)).toBeNull();
		expect(parseSavedAnswer('1.5', 3)).toBeNull();
		expect(parseSavedAnswer('<img src=x onerror=alert(1)>', 3)).toBeNull();
		expect(parseSavedAnswer('', 3)).toBeNull();
	});
});

it('builds a namespaced storage key', () => {
	expect(quizKey('regression-1')).toBe('quiz:regression-1');
});
