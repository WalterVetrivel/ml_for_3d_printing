import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { announcerStyleHash, settingsScriptHash } from './csp.ts';

const sha = (text: string) => `sha256-${createHash('sha256').update(text).digest('base64')}`;

describe('CSP hashes', () => {
	it('hashes the exact text of the one inline script in app.html', () => {
		const html = '<head><script>\n\tdoThing();\n</script></head>';
		expect(settingsScriptHash(html)).toBe(sha('\n\tdoThing();\n'));
	});

	it('refuses a page with more than one inline script', () => {
		expect(() => settingsScriptHash('<script>a</script><script>b</script>')).toThrow();
	});

	it('finds the real app.html script and announcer style', () => {
		expect(settingsScriptHash()).toMatch(/^sha256-[A-Za-z0-9+/]{43}=$/);
		expect(announcerStyleHash()).toMatch(/^sha256-[A-Za-z0-9+/]{43}=$/);
	});
});
