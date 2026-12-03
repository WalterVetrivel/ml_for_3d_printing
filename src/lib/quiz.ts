/**
 * Saved quiz answers. Each quiz stores the index of the chosen option in localStorage under
 * "quiz:<id>". Anything read back is checked before use, because storage can hold anything.
 */
export const QUIZ_PREFIX = 'quiz:';

export function quizKey(id: string): string {
	return QUIZ_PREFIX + id;
}

/** Returns a valid option index, or null if the saved value is missing or not usable. */
export function parseSavedAnswer(value: string | null, optionCount: number): number | null {
	if (value === null || !/^\d{1,3}$/.test(value)) return null;
	const index = Number(value);
	return index < optionCount ? index : null;
}

export function loadAnswer(id: string, optionCount: number): number | null {
	try {
		return parseSavedAnswer(localStorage.getItem(quizKey(id)), optionCount);
	} catch {
		return null;
	}
}

export function saveAnswer(id: string, index: number | null): void {
	try {
		if (index === null) localStorage.removeItem(quizKey(id));
		else localStorage.setItem(quizKey(id), String(index));
	} catch {
		// Storage can be blocked; the quiz still works without saving.
	}
}
