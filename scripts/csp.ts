/** Hashes for the few inline snippets that the Content Security Policy allows. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

/**
 * SvelteKit's route announcer (which tells screen readers about page changes) has an inline
 * style attribute. CSP blocks inline style attributes unless their hash is listed with
 * 'unsafe-hashes'. We read the attribute from SvelteKit's own source so the hash stays right
 * after upgrades. Only this exact style is allowed; no other inline style is.
 */
export function announcerStyleHash(): `sha256-${string}` {
	const require = createRequire(import.meta.url);
	const kitDir = dirname(require.resolve('@sveltejs/kit/package.json'));
	const source = readFileSync(join(kitDir, 'src/runtime/components/root.svelte'), 'utf8');
	const style = source.match(/id="svelte-announcer"[\s\S]*?style="([^"]+)"/)?.[1];
	if (!style) throw new Error('Could not find the SvelteKit announcer style for the CSP.');
	return `sha256-${createHash('sha256').update(style).digest('base64')}`;
}

/**
 * app.html has one small inline script that applies the saved theme and motion settings before
 * the first paint. CSP blocks inline scripts unless their hash is listed, so we hash the script
 * from the file itself. Editing the script updates the hash on the next build.
 */
export function settingsScriptHash(
	html = readFileSync(new URL('../src/app.html', import.meta.url), 'utf8')
): `sha256-${string}` {
	const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
	if (scripts.length !== 1) throw new Error('Expected exactly one inline script in app.html.');
	return `sha256-${createHash('sha256').update(scripts[0][1]).digest('base64')}`;
}
