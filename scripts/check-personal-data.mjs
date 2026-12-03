// Fails if the built site contains an email address or a phone number.
// The site must show only a name, role, profile, photo, and LinkedIn and GitHub links.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const dir = process.argv[2] ?? 'build';
if (!existsSync(dir)) {
	console.error(`Personal data check: "${dir}" not found. Run the build first.`);
	process.exit(1);
}

const textExts = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml', '.svg', '.webmanifest']);
const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.(?:[A-Za-z]{2,}\.)*[A-Za-z]{2,}/g;
// Indian mobile numbers with or without +91, and generic long international numbers.
const phone =
	/(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b|\+\d{1,3}[\s-]\d{2,4}[\s-]\d{3,4}[\s-]\d{3,4}/g;
// Package and tooling strings that look like emails but are not personal data.
const allow = [/@sveltejs\./, /@lucide\./, /@fontsource\./, /@[\d.]+x\./];

/**
 * @param {string} d
 * @returns {Generator<string>}
 */
function* walk(d) {
	for (const name of readdirSync(d)) {
		const path = join(d, name);
		if (statSync(path).isDirectory()) yield* walk(path);
		else if (textExts.has(extname(name))) yield path;
	}
}

const found = [];
for (const file of walk(dir)) {
	const text = readFileSync(file, 'utf8');
	for (const re of [email, phone]) {
		for (const m of text.matchAll(re)) {
			if (allow.some((a) => a.test(m[0]))) continue;
			found.push(`${file}: ${m[0]}`);
		}
	}
}

if (found.length) {
	console.error('Personal data check failed. Remove these from the site:');
	for (const f of found) console.error(`  ${f}`);
	process.exit(1);
}
console.log('Personal data check: no email addresses or phone numbers found.');
