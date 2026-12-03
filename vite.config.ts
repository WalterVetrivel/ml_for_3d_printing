import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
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
function announcerStyleHash(): `sha256-${string}` {
	const require = createRequire(import.meta.url);
	const kitDir = dirname(require.resolve('@sveltejs/kit/package.json'));
	const source = readFileSync(join(kitDir, 'src/runtime/components/root.svelte'), 'utf8');
	const style = source.match(/id="svelte-announcer"[\s\S]*?style="([^"]+)"/)?.[1];
	if (!style) throw new Error('Could not find the SvelteKit announcer style for the CSP.');
	return `sha256-${createHash('sha256').update(style).digest('base64')}`;
}

// The site is served from https://waltervetrivel.github.io/ml_for_3d_printing/.
// In CI, actions/configure-pages provides BASE_PATH; locally it is empty.
const base = process.env.BASE_PATH ?? '';

export default defineConfig({
	plugins: [
		// mdsvex 1.x is a Vite plugin and must come before sveltekit().
		mdsvex({ extensions: ['.md'] }),
		sveltekit({
			extensions: ['.svelte', '.md'],
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			paths: { base: base as '' | `/${string}` },
			// Prerendered pages get this policy as a <meta http-equiv> tag, with hashes for
			// SvelteKit's own inline scripts. GitHub Pages cannot send headers, so
			// frame-ancestors, report-to and sandbox are not available here.
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['none'],
					'script-src': ['self'],
					'worker-src': ['self'],
					'style-src': ['self', 'unsafe-hashes', announcerStyleHash()],
					'img-src': ['self', 'data:'],
					'font-src': ['self'],
					'connect-src': ['self'],
					'manifest-src': ['self'],
					'base-uri': ['none'],
					'form-action': ['none'],
					'object-src': ['none'],
					'upgrade-insecure-requests': true
				}
			}
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'unit',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}', 'scripts/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}', 'src/**/*.e2e.{js,ts}']
				}
			}
		]
	}
});
