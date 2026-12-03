// Warns about filler words and phrases in page text (see the spec, "Plain writing, no filler").
// It only warns: a person decides. Pass --strict to make it fail instead.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const roots = ['src/routes', 'src/lib/content', 'src/lib/interactives'];
const exts = new Set(['.md', '.svelte', '.ts']);
const patterns = [
	/\bin today'?s (world|age)\b/i,
	/\bever[- ]evolving\b/i,
	/\blet'?s dive in\b/i,
	/\bin conclusion\b/i,
	/\bhappy learning\b/i,
	/\bdelve\b/i,
	/(?<!face[ -])\bunlock(s|ing)?\b/i, // "face unlock" is the product name
	/\bunleash\w*\b/i,
	/\bharness\w*\b/i,
	/\bleverag\w*\b/i,
	/\bempower\w*\b/i,
	/\belevat\w*\b/i,
	/\bseamless\w*\b/i,
	/\bcutting[- ]edge\b/i,
	/\bgame[- ]changer\b/i,
	/\brevolutioni[sz]\w*\b/i,
	/\btransformative\b/i,
	/\btapestry\b/i,
	/\brealm\b/i,
	/\bjourney\b/i,
	/\bit'?s not just\b/i,
	/\bwhether you'?re\b/i,
	/\bisn'?t just about\b/i,
	/\b(amazing|incredibly|powerful)\b/i,
	/\bit'?s (important|worth) (to note|noting|mentioning)\b/i,
	/—/ // em dash
];

/**
 * @param {string} dir
 * @returns {Generator<string>}
 */
function* walk(dir) {
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) yield* walk(path);
		else if (exts.has(extname(name)) && !/\.(spec|test|e2e)\.ts$/.test(name)) yield path;
	}
}

let hits = 0;
for (const root of roots) {
	for (const file of walk(root)) {
		readFileSync(file, 'utf8')
			.split('\n')
			.forEach((line, i) => {
				for (const re of patterns) {
					const m = line.match(re);
					if (m) {
						hits++;
						console.log(`${file}:${i + 1}: "${m[0]}"`);
					}
				}
			});
	}
}

if (hits === 0) console.log('Word check: no filler words found.');
else {
	console.log(`Word check: ${hits} possible filler word(s). Please review.`);
	if (process.argv.includes('--strict')) process.exit(1);
}
