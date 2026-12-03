import { resolve } from '$app/paths';

type ResolveArgs = Parameters<typeof resolve>;

/**
 * Turns a page path from the page list (no leading slash, '' for home) into a link
 * that includes the GitHub Pages base path.
 */
export function pageHref(path: string): string {
	if (path === '') return resolve('/');
	// The page list is checked by unit tests; resolve()'s strict typing cannot see that.
	return resolve(...([path] as ResolveArgs));
}
